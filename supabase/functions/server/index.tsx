import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// 创建 Supabase 客户端
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// 辅助函数：验证用户
async function authenticateUser(authHeader: string | null) {
  if (!authHeader) {
    return { error: "Missing authorization header", user: null };
  }
  const token = authHeader.split(' ')[1];
  if (!token) {
    return { error: "Invalid authorization header", user: null };
  }
  
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) {
    return { error: "Unauthorized", user: null };
  }
  
  return { error: null, user };
}

// Health check endpoint
app.get("/make-server-79f447b3/health", (c) => {
  return c.json({ status: "ok" });
});

// 用户注册
app.post("/make-server-79f447b3/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // 自动确认邮箱（因为尚未配置邮箱服务器）
      email_confirm: true
    });
    
    if (error) {
      console.log(`注册错误: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }
    
    // 初始化用户数据
    const userId = data.user.id;
    await kv.set(`user:${userId}:membership`, { type: 'free', recipeCount: 0 });
    await kv.set(`user:${userId}:profile`, { 
      name, 
      email, 
      age: null, 
      height: null, 
      weight: null, 
      diseases: [],
      activityLevel: null,
      occupation: null,
      goals: [],
      preferences: null,
      dislikes: null,
      allergies: null,
      onboarded: false
    });
    
    return c.json({ user: data.user });
  } catch (error) {
    console.log(`注册服务器错误: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// 用户登录
app.post("/make-server-79f447b3/signin", async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      console.log(`登录错误: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }
    
    return c.json({ 
      session: data.session,
      user: data.user
    });
  } catch (error) {
    console.log(`登录服务器错误: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// 获取用户资料
app.get("/make-server-79f447b3/profile", async (c) => {
  const { error, user } = await authenticateUser(c.req.header('Authorization'));
  if (error) return c.json({ error }, 401);
  
  try {
    const profile = await kv.get(`user:${user!.id}:profile`);
    return c.json({ profile });
  } catch (err) {
    console.log(`获取用户资料错误: ${err}`);
    return c.json({ error: "Failed to fetch profile" }, 500);
  }
});

// 更新用户资料
app.put("/make-server-79f447b3/profile", async (c) => {
  const { error, user } = await authenticateUser(c.req.header('Authorization'));
  if (error) return c.json({ error }, 401);
  
  try {
    const updates = await c.req.json();
    const currentProfile = await kv.get(`user:${user!.id}:profile`) || {};
    const newProfile = { ...currentProfile, ...updates };
    await kv.set(`user:${user!.id}:profile`, newProfile);
    
    return c.json({ profile: newProfile });
  } catch (err) {
    console.log(`更新用户资料错误: ${err}`);
    return c.json({ error: "Failed to update profile" }, 500);
  }
});

// 获取会员状态
app.get("/make-server-79f447b3/membership", async (c) => {
  const { error, user } = await authenticateUser(c.req.header('Authorization'));
  if (error) return c.json({ error }, 401);
  
  try {
    const membership = await kv.get(`user:${user!.id}:membership`) || { type: 'free', recipeCount: 0 };
    return c.json({ membership });
  } catch (err) {
    console.log(`获取会员状态错误: ${err}`);
    return c.json({ error: "Failed to fetch membership" }, 500);
  }
});

// 生成食谱
app.post("/make-server-79f447b3/recipes/generate", async (c) => {
  const { error, user } = await authenticateUser(c.req.header('Authorization'));
  if (error) return c.json({ error }, 401);
  
  try {
    const { mode, people, dishes, soups, preferences } = await c.req.json(); 
    // mode: "work", "home", "custom"
    // people: number (旧参数，保留兼容)
    // dishes: number (菜品数量)
    // soups: number (汤品数量)
    // preferences: string (家庭饮食偏好)
    
    // 检查会员状态和食谱数量限制
    const membership = await kv.get(`user:${user!.id}:membership`) || { type: 'free', recipeCount: 0 };
    if (membership.type === 'free' && membership.recipeCount >= 8) {
      return c.json({ error: "已达到非会员食谱上限（8份）。请升级为会员以获取无限食谱。" }, 403);
    }
    
    // 获取用户健康信息
    const profile = await kv.get(`user:${user!.id}:profile`) || {};
    
    // 生成食谱（模拟智能生成）
    const recipeId = `recipe_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const recipe = generateRecipe(profile, mode, { people, dishes, soups, preferences });
    
    // 保存食谱
    await kv.set(`recipe:${recipeId}`, { ...recipe, id: recipeId, userId: user!.id, createdAt: new Date().toISOString() });
    
    // 更新用户食谱列表
    const userRecipes = await kv.get(`user:${user!.id}:recipes`) || [];
    userRecipes.push(recipeId);
    await kv.set(`user:${user!.id}:recipes`, userRecipes);
    
    // 更新食谱计数
    if (membership.type === 'free') {
      membership.recipeCount += 1;
      await kv.set(`user:${user!.id}:membership`, membership);
    }
    
    return c.json({ recipe: { ...recipe, id: recipeId } });
  } catch (err) {
    console.log(`生成食谱错误: ${err}`);
    return c.json({ error: "Failed to generate recipe" }, 500);
  }
});

// 获取用户食谱列表
app.get("/make-server-79f447b3/recipes", async (c) => {
  const { error, user } = await authenticateUser(c.req.header('Authorization'));
  if (error) return c.json({ error }, 401);
  
  try {
    const recipeIds = await kv.get(`user:${user!.id}:recipes`) || [];
    const recipes = await kv.mget(recipeIds.map((id: string) => `recipe:${id}`));
    
    return c.json({ recipes });
  } catch (err) {
    console.log(`获取食谱列表错误: ${err}`);
    return c.json({ error: "Failed to fetch recipes" }, 500);
  }
});

// 收藏食谱
app.post("/make-server-79f447b3/recipes/:id/favorite", async (c) => {
  const { error, user } = await authenticateUser(c.req.header('Authorization'));
  if (error) return c.json({ error }, 401);
  
  try {
    const recipeId = c.req.param('id');
    const favorites = await kv.get(`user:${user!.id}:favorites`) || [];
    
    if (!favorites.includes(recipeId)) {
      favorites.push(recipeId);
      await kv.set(`user:${user!.id}:favorites`, favorites);
    }
    
    return c.json({ success: true });
  } catch (err) {
    console.log(`收藏食谱错误: ${err}`);
    return c.json({ error: "Failed to favorite recipe" }, 500);
  }
});

// 取消收藏
app.delete("/make-server-79f447b3/recipes/:id/favorite", async (c) => {
  const { error, user } = await authenticateUser(c.req.header('Authorization'));
  if (error) return c.json({ error }, 401);
  
  try {
    const recipeId = c.req.param('id');
    let favorites = await kv.get(`user:${user!.id}:favorites`) || [];
    favorites = favorites.filter((id: string) => id !== recipeId);
    await kv.set(`user:${user!.id}:favorites`, favorites);
    
    return c.json({ success: true });
  } catch (err) {
    console.log(`取消收藏错误: ${err}`);
    return c.json({ error: "Failed to unfavorite recipe" }, 500);
  }
});

// 获取收藏列表
app.get("/make-server-79f447b3/favorites", async (c) => {
  const { error, user } = await authenticateUser(c.req.header('Authorization'));
  if (error) return c.json({ error }, 401);
  
  try {
    const favoriteIds = await kv.get(`user:${user!.id}:favorites`) || [];
    const favorites = await kv.mget(favoriteIds.map((id: string) => `recipe:${id}`));
    
    return c.json({ favorites });
  } catch (err) {
    console.log(`获取收藏列表错误: ${err}`);
    return c.json({ error: "Failed to fetch favorites" }, 500);
  }
});

// 记录饮食日期
app.post("/make-server-79f447b3/meal-records", async (c) => {
  const { error, user } = await authenticateUser(c.req.header('Authorization'));
  if (error) return c.json({ error }, 401);
  
  try {
    const { recipeId, date, mealType } = await c.req.json(); // mealType: "breakfast", "lunch", "dinner"
    
    const records = await kv.get(`user:${user!.id}:meal_records`) || [];
    records.push({ recipeId, date, mealType, timestamp: new Date().toISOString() });
    await kv.set(`user:${user!.id}:meal_records`, records);
    
    return c.json({ success: true });
  } catch (err) {
    console.log(`记录饮食日期错误: ${err}`);
    return c.json({ error: "Failed to record meal" }, 500);
  }
});

// 获取日历数据
app.get("/make-server-79f447b3/calendar", async (c) => {
  const { error, user } = await authenticateUser(c.req.header('Authorization'));
  if (error) return c.json({ error }, 401);
  
  try {
    const year = c.req.query('year');
    const month = c.req.query('month');
    
    const calendarKey = `user:${user!.id}:calendar:${year}-${month}`;
    const calendar = await kv.get(calendarKey) || {};
    
    return c.json({ calendar });
  } catch (err) {
    console.log(`获取日历数据错误: ${err}`);
    return c.json({ error: "Failed to fetch calendar" }, 500);
  }
});

// 添加食谱到日历
app.post("/make-server-79f447b3/calendar", async (c) => {
  const { error, user } = await authenticateUser(c.req.header('Authorization'));
  if (error) return c.json({ error }, 401);
  
  try {
    const { date, recipeId } = await c.req.json(); // date: "2026-01-16", recipeId: "recipe_xxx"
    
    // 验证食谱是否存在且属于该用户
    const recipe = await kv.get(`recipe:${recipeId}`);
    if (!recipe || recipe.userId !== user!.id) {
      return c.json({ error: "Recipe not found or unauthorized" }, 404);
    }
    
    // 提取年月用于索引
    const [year, month] = date.split('-');
    const calendarKey = `user:${user!.id}:calendar:${year}-${month}`;
    
    // 获取当月日历数据
    const calendar = await kv.get(calendarKey) || {};
    
    // 添加或更新该日期的食谱
    calendar[date] = recipeId;
    
    // 保存日历数据
    await kv.set(calendarKey, calendar);
    
    return c.json({ success: true });
  } catch (err) {
    console.log(`添加食谱到日历错误: ${err}`);
    return c.json({ error: "Failed to add to calendar" }, 500);
  }
});

// 从日历删除食谱
app.delete("/make-server-79f447b3/calendar/:date", async (c) => {
  const { error, user } = await authenticateUser(c.req.header('Authorization'));
  if (error) return c.json({ error }, 401);
  
  try {
    const date = c.req.param('date'); // "2026-01-16"
    const [year, month] = date.split('-');
    const calendarKey = `user:${user!.id}:calendar:${year}-${month}`;
    
    const calendar = await kv.get(calendarKey) || {};
    delete calendar[date];
    
    await kv.set(calendarKey, calendar);
    
    return c.json({ success: true });
  } catch (err) {
    console.log(`从日历删除食谱错��: ${err}`);
    return c.json({ error: "Failed to delete from calendar" }, 500);
  }
});

// 辅助函数：生成食谱
function generateRecipe(profile: any, mode: string, options?: { people?: number, dishes?: number, soups?: number, preferences?: string }) {
  // 默认人数为1
  const servings = options?.people || 1;
  const multiplier = servings; // 食材份量倍数
  
  // 示例食材库
  const proteins = ['鸡胸肉', '瘦牛肉', '三文鱼', '豆腐', '鸡蛋'];
  const vegetables = ['西兰花', '胡萝卜', '菠菜', '番茄', '青椒'];
  const carbs = ['糙米', '紫薯', '全麦面包', '燕麦', '藜麦'];
  const spicy = ['辣椒', '麻椒', '花椒', '姜', '蒜'];
  
  // 根据模式生成相应食谱
  let modeName = '';
  let breakfast, lunch, dinner;
  
  if (mode === 'custom') {
    // 使用用户提供的菜品和汤品数量
    const dishCount = options?.dishes || 2;
    const soupCount = options?.soups || 1;
    const customPrefs = options?.preferences || '';
    
    modeName = `定制版 (${dishCount}菜${soupCount > 0 ? soupCount + '汤' : ''})`;
    
    // 解析用户偏好，提取禁忌食材
    const avoidIngredients: string[] = [];
    if (customPrefs) {
      // 简单的关键词匹配：不能吃、不爱吃、过敏等
      const lowerPrefs = customPrefs.toLowerCase();
      if (lowerPrefs.includes('辣') || lowerPrefs.includes('辣椒')) {
        avoidIngredients.push('辣椒', '麻椒', '花椒');
      }
      if (lowerPrefs.includes('胡萝卜')) {
        avoidIngredients.push('胡萝卜');
      }
      if (lowerPrefs.includes('肉') && (lowerPrefs.includes('不能吃') || lowerPrefs.includes('不爱吃'))) {
        avoidIngredients.push('牛肉', '猪肉', '排骨');
      }
    }
    
    // 过滤可用的食材
    const availableProteins = proteins.filter(p => !avoidIngredients.some(avoid => p.includes(avoid)));
    const availableVeggies = vegetables.filter(v => !avoidIngredients.some(avoid => v.includes(avoid)));
    const availableSpicy = spicy.filter(s => !avoidIngredients.some(avoid => s.includes(avoid)));
    
    breakfast = {
      name: '定制早餐',
      ingredients: [
        { name: '鸡蛋', weight: `${2 * multiplier}个`, calories: 140 * multiplier },
        { name: '全麦吐司', weight: `${2 * multiplier}片`, calories: 160 * multiplier },
        { name: '牛奶', weight: `${250 * multiplier}ml`, calories: 150 * multiplier }
      ],
      method: '1. 煮鸡蛋8分\\n2. 吐司烤至金黄\\n3. 搭配牛奶食用',
      totalCalories: 450 * multiplier
    };
    
    // 生成午餐菜品
    const lunchDishes = [];
    for (let i = 0; i < Math.min(dishCount, 3); i++) {
      if (i === 0 && availableProteins.length > 0) {
        lunchDishes.push({ 
          name: availableProteins[i % availableProteins.length], 
          weight: `${200 * multiplier}g`, 
          calories: 240 * multiplier 
        });
      } else if (availableVeggies.length > 0) {
        lunchDishes.push({ 
          name: availableVeggies[i % availableVeggies.length], 
          weight: `${150 * multiplier}g`, 
          calories: 45 * multiplier 
        });
      }
    }
    
    // 添加汤品
    if (soupCount > 0) {
      lunchDishes.push({ name: '时蔬汤', weight: `${300 * multiplier}ml`, calories: 60 * multiplier });
    }
    
    // 添加主食
    lunchDishes.push({ 
      name: carbs[Math.floor(Math.random() * carbs.length)], 
      weight: `${150 * multiplier}g`, 
      calories: 180 * multiplier 
    });
    
    lunch = {
      name: `定制午餐`,
      ingredients: lunchDishes,
      method: `1. 主菜蛋白质煎炒至熟\\n2. ${dishCount}种蔬菜分别烹饪\\n${soupCount > 0 ? '3. 煮制汤品\\n4. ' : '3. '}主食蒸煮熟透${customPrefs ? `\\n\\n💡 已根据您的偏好调整：${customPrefs}` : ''}`,
      totalCalories: lunchDishes.reduce((sum, d) => sum + d.calories, 0)
    };
    
    // 生成晚餐菜品
    const dinnerDishes = [];
    for (let i = 0; i < Math.min(dishCount, 3); i++) {
      if (i === 0 && availableProteins.length > 1) {
        dinnerDishes.push({ 
          name: availableProteins[(i + 1) % availableProteins.length], 
          weight: `${180 * multiplier}g`, 
          calories: 200 * multiplier 
        });
      } else if (availableVeggies.length > i + 2) {
        dinnerDishes.push({ 
          name: availableVeggies[(i + 2) % availableVeggies.length], 
          weight: `${150 * multiplier}g`, 
          calories: 45 * multiplier 
        });
      }
    }
    
    // 添加汤品
    if (soupCount > 0) {
      dinnerDishes.push({ name: '鲜菇汤', weight: `${300 * multiplier}ml`, calories: 80 * multiplier });
    }
    
    // 添加主食
    dinnerDishes.push({ name: '米饭', weight: `${120 * multiplier}g`, calories: 140 * multiplier });
    
    dinner = {
      name: `定制晚餐`,
      ingredients: dinnerDishes,
      method: `1. 蛋白质食材烹煮\\n2. ${dishCount}种蔬菜分别处理\\n${soupCount > 0 ? '3. 熬制汤品\\n4. ' : '3. '}米饭蒸熟${customPrefs ? `\\n\\n💡 已根据您的偏好调整：${customPrefs}` : ''}`,
      totalCalories: dinnerDishes.reduce((sum, d) => sum + d.calories, 0)
    };
  } else if (mode === 'home') {
    modeName = '宅家版';
    breakfast = {
      name: '懒人早餐',
      ingredients: [
        { name: '鸡蛋', weight: `${2 * multiplier}个`, calories: 140 * multiplier },
        { name: '全麦面包', weight: `${2 * multiplier}片`, calories: 160 * multiplier },
        { name: '牛奶', weight: `${250 * multiplier}ml`, calories: 150 * multiplier }
      ],
      method: '水煮蛋配面包和牛奶即可',
      totalCalories: 450 * multiplier
    };
    
    lunch = {
      name: '麻辣烫套餐',
      ingredients: [
        { name: '牛肉丸', weight: `${100 * multiplier}g`, calories: 200 * multiplier },
        { name: '豆腐泡', weight: `${80 * multiplier}g`, calories: 150 * multiplier },
        { name: '土豆片', weight: `${100 * multiplier}g`, calories: 77 * multiplier },
        { name: '生菜', weight: `${50 * multiplier}g`, calories: 8 * multiplier },
        { name: '金针菇', weight: `${50 * multiplier}g`, calories: 13 * multiplier },
        { name: spicy[Math.floor(Math.random() * spicy.length)], weight: '适量', calories: 20 * multiplier }
      ],
      method: '1. 烧开麻辣汤底\\n2. 依次放入食材煮熟\\n3. 捞出配麻酱或香油食用',
      totalCalories: 468 * multiplier
    };
    
    dinner = {
      name: '居家晚餐',
      ingredients: [
        { name: '排骨', weight: `${150 * multiplier}g`, calories: 300 * multiplier },
        { name: '冬瓜', weight: `${150 * multiplier}g`, calories: 18 * multiplier },
        { name: '白米饭', weight: `${150 * multiplier}g`, calories: 170 * multiplier }
      ],
      method: '1. 排骨焯水去血水\\n2. 加冬瓜炖煮1小时\\n3. 调味出锅\\n4. 配米饭用',
      totalCalories: 488 * multiplier
    };
  } else {
    // work mode
    modeName = '上班版';
    breakfast = {
      name: '营养早餐',
      ingredients: [
        { name: '鸡蛋', weight: `${2 * multiplier}个`, calories: 140 * multiplier },
        { name: '全麦面包', weight: `${2 * multiplier}片`, calories: 160 * multiplier },
        { name: '牛奶', weight: `${250 * multiplier}ml`, calories: 150 * multiplier }
      ],
      method: '1. 煮鸡蛋8分钟\\n2. 面包烤至金黄\\n3. 配牛奶食用',
      totalCalories: 450 * multiplier
    };
    
    lunch = {
      name: '工作便当',
      ingredients: [
        { name: proteins[Math.floor(Math.random() * proteins.length)], weight: `${150 * multiplier}g`, calories: 180 * multiplier },
        { name: vegetables[Math.floor(Math.random() * vegetables.length)], weight: `${200 * multiplier}g`, calories: 60 * multiplier },
        { name: carbs[Math.floor(Math.random() * carbs.length)], weight: `${100 * multiplier}g`, calories: 130 * multiplier }
      ],
      method: '1. 蛋白质食材切块，用少油煎至金黄\\n2. 蔬菜焯水或清炒\\n3. 主食蒸熟\\n4. 搭配酱料调味',
      totalCalories: 370 * multiplier
    };
    
    dinner = {
      name: '轻食晚餐',
      ingredients: [
        { name: '虾仁', weight: `${120 * multiplier}g`, calories: 90 * multiplier },
        { name: '蔬菜沙拉', weight: `${200 * multiplier}g`, calories: 50 * multiplier },
        { name: '藜麦', weight: `${80 * multiplier}g`, calories: 120 * multiplier }
      ],
      method: '1. 虾仁焯水去腥\\n2. 蔬菜洗净切块\\n3. 藜麦煮熟\\n4. 混合拌匀，加柠檬汁和橄榄油',
      totalCalories: 260 * multiplier
    };
  }
  
  return {
    mode: modeName,
    servings: servings,
    breakfast,
    lunch,
    dinner,
    totalDailyCalories: breakfast.totalCalories + lunch.totalCalories + dinner.totalCalories,
    nutritionTips: generateNutritionTips(profile)
  };
}

function generateNutritionTips(profile: any) {
  const tips = ['均衡饮食，多吃蔬菜水果'];
  
  if (profile.age && profile.age > 50) {
    tips.push('注意补钙，多食用奶制品和豆制品');
  }
  
  if (profile.diseases && profile.diseases.includes('高血压')) {
    tips.push('控制盐分摄入，少于6克/天');
  }
  
  if (profile.diseases && profile.diseases.includes('糖尿病')) {
    tips.push('控制碳水化合物摄入，选择低GI食物');
  }
  
  tips.push('每天饮水1500-2000ml');
  tips.push('适量运动，每周150分钟以上');
  
  return tips;
}

Deno.serve(app.fetch);