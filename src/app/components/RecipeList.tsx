import { useState, useEffect } from 'react';
import { projectId } from '@/utils/supabase/info';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { BookOpen, Flame, Calendar, Search, X } from 'lucide-react';
import { RecipeDisplay } from '@/app/components/RecipeDisplay';
import { toast } from 'sonner';

const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-79f447b3`;

interface RecipeListProps {
  session: any;
}

export function RecipeList({ session }: RecipeListProps) {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${serverUrl}/recipes`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setRecipes(data.recipes || []);
      } else {
        toast.error('获取食谱列表失败');
      }
    } catch (error) {
      toast.error('获取食谱列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 搜索过滤函数
  const filteredRecipes = recipes.filter(recipe => {
    if (!searchQuery.trim()) return true;
    
    const query = searchQuery.toLowerCase();
    return (
      recipe.breakfast?.name?.toLowerCase().includes(query) ||
      recipe.lunch?.name?.toLowerCase().includes(query) ||
      recipe.dinner?.name?.toLowerCase().includes(query) ||
      recipe.mode?.toLowerCase().includes(query)
    );
  });

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4CAF50] mx-auto"></div>
        <p className="mt-4 text-[#666666]">加载中...</p>
      </div>
    );
  }

  if (selectedRecipe) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => setSelectedRecipe(null)}>
          ← 返回列表
        </Button>
        <RecipeDisplay recipe={selectedRecipe} session={session} />
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">还没有食谱</h3>
          <p className="text-gray-600 mb-4">开始生成您的第一份健康食谱吧！</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[#333333]">我的食谱</h2>
          <p className="text-[#666666]">共 {recipes.length} 份食谱</p>
        </div>
        
        {/* 搜索图标按钮 */}
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full hover:bg-[#4CAF50]/10"
          onClick={() => setSearchOpen(!searchOpen)}
        >
          <Search className="w-5 h-5 text-[#4CAF50]" />
        </Button>
      </div>

      {/* 搜索输入框 */}
      {searchOpen && (
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#666666]" />
          <Input
            type="text"
            placeholder="搜索食谱名称、模式..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-10 h-12 rounded-2xl border-[#4CAF50]/30 focus:border-[#4CAF50]"
            autoFocus
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 rounded-full"
              onClick={() => setSearchQuery('')}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRecipes.map((recipe) => (
          <Card key={recipe.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedRecipe(recipe)}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="truncate">今日食谱</span>
                <Badge variant="secondary">{recipe.mode}</Badge>
              </CardTitle>
              <CardDescription className="flex items-center gap-2 text-sm">
                <Calendar className="w-3 h-3" />
                {new Date(recipe.createdAt).toLocaleDateString('zh-CN')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">早餐</span>
                  <span className="font-medium">{recipe.breakfast.name}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">午餐</span>
                  <span className="font-medium">{recipe.lunch.name}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">晚餐</span>
                  <span className="font-medium">{recipe.dinner.name}</span>
                </div>
                <div className="flex items-center justify-between text-sm pt-2 border-t">
                  <span className="text-[#666666] flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    总热量
                  </span>
                  <span className="font-semibold text-[#4CAF50]">{recipe.totalDailyCalories} 卡</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 无搜索结果提示 */}
      {searchQuery && filteredRecipes.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">未找到相关食谱</h3>
            <p className="text-gray-600">试试其他关键词吧</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}