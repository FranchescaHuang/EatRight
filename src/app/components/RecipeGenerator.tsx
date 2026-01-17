import { useState } from 'react';
import { projectId } from '@/utils/supabase/info';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/app/components/ui/radio-group';
import { Label } from '@/app/components/ui/label';
import { Input } from '@/app/components/ui/input';
import { Briefcase, Home, Sparkles, Calendar, Flame, ChefHat, Users, Settings2, Salad } from 'lucide-react';
import { toast } from 'sonner';
import { RecipeDisplay } from '@/app/components/RecipeDisplay';

const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-79f447b3`;

interface RecipeGeneratorProps {
  session: any;
  membership: any;
}

export function RecipeGenerator({ session, membership }: RecipeGeneratorProps) {
  const [mode, setMode] = useState<'work' | 'home' | 'light'>('work');
  const [loading, setLoading] = useState(false);
  const [recipe, setRecipe] = useState<any>(null);
  const [showCustomize, setShowCustomize] = useState(false);
  const [customDishes, setCustomDishes] = useState('2');
  const [customSoups, setCustomSoups] = useState('1');
  const [customPreferences, setCustomPreferences] = useState('');

  const handleGenerate = async () => {
    setLoading(true);

    try {
      const response = await fetch(`${serverUrl}/recipes/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ mode })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '生成食谱失败');
      }

      setRecipe(data.recipe);
      toast.success('食谱生成成功！');
    } catch (error: any) {
      toast.error(error.message || '生成食谱失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomGenerate = async () => {
    if (!customDishes || parseInt(customDishes) < 1) {
      toast.error('请输入有效的菜品数量');
      return;
    }

    setLoading(true);
    setShowCustomize(false); // 关闭定制面板

    try {
      const response = await fetch(`${serverUrl}/recipes/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ 
          mode: 'custom',
          dishes: parseInt(customDishes),
          soups: parseInt(customSoups),
          preferences: customPreferences
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '生成食谱失败');
      }

      setRecipe(data.recipe);
      toast.success(`已为 ${customDishes} 个菜品生成定制食谱！`);
    } catch (error: any) {
      toast.error(error.message || '生成食谱失败');
    } finally {
      setLoading(false);
    }
  };

  const canGenerate = !membership || membership.type === 'premium' || membership.recipeCount < 8;

  return (
    <div className="space-y-6 pb-8 pt-6">
      {/* 模式选择卡片 */}
      <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100">
        <Label className="text-[17px] font-semibold text-gray-900 mb-5 block">选择饮食模式</Label>
        <RadioGroup 
          value={showCustomize ? '' : mode} 
          onValueChange={(value) => {
            setMode(value as 'work' | 'home' | 'light');
            if (showCustomize) {
              setShowCustomize(false);
            }
          }}
        >
          <div className="grid grid-cols-1 gap-4">
            <Label
              htmlFor="work-mode"
              className={`flex items-start space-x-4 rounded-[20px] p-5 cursor-pointer transition-all border-2 ${
                mode === 'work' && !showCustomize
                  ? 'border-[#4CAF50] bg-[#F1F8F4]' 
                  : 'border-gray-100 bg-gray-50/50 hover:border-gray-200'
              }`}
            >
              <RadioGroupItem value="work" id="work-mode" className="mt-1.5" />
              <div className="flex-1">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-9 h-9 bg-[#4CAF50] rounded-xl flex items-center justify-center">
                    <Briefcase className="w-[18px] h-[18px] text-white" />
                  </div>
                  <span className="font-semibold text-[16px] text-gray-900">上班版（一锅炒）</span>
                </div>
                <p className="text-[14px] text-gray-600 leading-relaxed pl-11">
                  快速简便的健康炒菜搭配，营养均衡易携带
                </p>
              </div>
            </Label>

            <Label
              htmlFor="home-mode"
              className={`flex items-start space-x-4 rounded-[20px] p-5 cursor-pointer transition-all border-2 ${
                mode === 'home' && !showCustomize
                  ? 'border-[#4CAF50] bg-[#F1F8F4]' 
                  : 'border-gray-100 bg-gray-50/50 hover:border-gray-200'
              }`}
            >
              <RadioGroupItem value="home" id="home-mode" className="mt-1.5" />
              <div className="flex-1">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-9 h-9 bg-[#66BB6A] rounded-xl flex items-center justify-center">
                    <Home className="w-[18px] h-[18px] text-white" />
                  </div>
                  <span className="font-semibold text-[16px] text-gray-900">宅家版（一锅煮）</span>
                </div>
                <p className="text-[14px] text-gray-600 leading-relaxed pl-11">
                  这里是麻辣烫和火锅，多种食材自由搭配
                </p>
              </div>
            </Label>

            <Label
              htmlFor="light-mode"
              className={`flex items-start space-x-4 rounded-[20px] p-5 cursor-pointer transition-all border-2 ${
                mode === 'light' && !showCustomize
                  ? 'border-[#4CAF50] bg-[#F1F8F4]' 
                  : 'border-gray-100 bg-gray-50/50 hover:border-gray-200'
              }`}
            >
              <RadioGroupItem value="light" id="light-mode" className="mt-1.5" />
              <div className="flex-1">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-9 h-9 bg-[#81C784] rounded-xl flex items-center justify-center">
                    <Salad className="w-[18px] h-[18px] text-white" />
                  </div>
                  <span className="font-semibold text-[16px] text-gray-900">轻食版（沙拉碗）</span>
                </div>
                <p className="text-[14px] text-gray-600 leading-relaxed pl-11">
                  严格控制卡路里的摄入，吃瘦也吃健康
                </p>
              </div>
            </Label>
          </div>
        </RadioGroup>

        {/* 定制提示 */}
        <div className="mt-5 pt-4 border-t border-gray-100 text-center">
          <button 
            onClick={() => setShowCustomize(!showCustomize)}
            className="text-[14px] text-[#4CAF50] hover:text-[#45a049] font-medium hover:underline cursor-pointer transition-all"
          >
            都不想要？定制你的饭 →
          </button>
        </div>

        {/* 定制人数区域 */}
        {showCustomize && (
          <div className="mt-5 bg-[#F1F8F4] border-2 border-[#4CAF50] rounded-[20px] p-6 space-y-5 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center gap-2.5 mb-1">
              <Settings2 className="w-5 h-5 text-[#4CAF50]" />
              <h3 className="font-semibold text-gray-900 text-[16px]">定制你的饭</h3>
            </div>
            
            {/* 菜品和汤品选择 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2.5">
               
                <div className="flex gap-2 items-center">
                  <Input
                    id="custom-dishes"
                    type="number"
                    min="1"
                    max="10"
                    value={customDishes}
                    onChange={(e) => setCustomDishes(e.target.value)}
                    className="h-12 rounded-xl text-center font-semibold text-[16px]"
                  />
                  <span className="text-[14px] text-gray-500">菜</span>
                </div>
              </div>

              <div className="space-y-2.5">
                
                <div className="flex gap-2 items-center">
                  <Input
                    id="custom-soups"
                    type="number"
                    min="0"
                    max="5"
                    value={customSoups}
                    onChange={(e) => setCustomSoups(e.target.value)}
                    className="h-12 rounded-xl text-center font-semibold text-[16px]"
                  />
                  <span className="text-[14px] text-gray-500">汤</span>
                </div>
              </div>
            </div>

            {/* 家庭饮食偏好 */}
            <div className="space-y-2.5">
              <Label htmlFor="custom-preferences" className="text-[16px] text-gray-700 font-medium flex items-center gap-1.5">
                <span>🍃</span>
                饮食偏好
              </Label>
              <textarea
                id="custom-preferences"
                value={customPreferences}
                onChange={(e) => setCustomPreferences(e.target.value)}
                className="w-full min-h-[110px] p-4 rounded-xl border border-gray-200 bg-white focus:border-[#4CAF50] focus:ring-2 focus:ring-[#4CAF50]/20 outline-none resize-none text-[14px] leading-relaxed"
                placeholder="最近不想吃牛肉..."
              />
              
            </div>

            <Button
              onClick={handleCustomGenerate}
              disabled={loading}
              className="w-full h-13 rounded-xl bg-[#4CAF50] hover:bg-[#45a049] text-white font-semibold text-[16px] shadow-sm"
            >
              <ChefHat className="w-5 h-5 mr-2" />
              生成今日食谱
            </Button>
          </div>
        )}

        {/* 会员提示 */}
        {!showCustomize && membership && membership.type === 'free' && (
          <div className="mt-5 bg-amber-50 border border-amber-200/50 rounded-[18px] p-4">
            <p className="text-[14px] text-amber-800 leading-relaxed">
              <strong className="font-semibold">非会员限制：</strong> 您还可以生成 <strong className="font-semibold">{8 - membership.recipeCount}</strong> 份食谱
            </p>
          </div>
        )}

        {/* 生成按钮 */}
        {!showCustomize && (
          <Button
            onClick={handleGenerate}
            disabled={loading || !canGenerate}
            className="w-full mt-6 h-14 text-[16px] font-semibold rounded-[18px] bg-[#4CAF50] hover:bg-[#45a049] shadow-md hover:shadow-lg transition-all"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                生成中...
              </>
            ) : (
              <>
                <ChefHat className="w-5 h-5 mr-2" />
                生成今日食谱
              </>
            )}
          </Button>
        )}

        {!showCustomize && !canGenerate && (
          <p className="text-center text-[14px] text-red-600 mt-4 leading-relaxed">
            您已达到非会员食谱上限（8份）。请升级为会员以继续使用。
          </p>
        )}
      </div>

      {/* 显示生成的食谱 */}
      {recipe && <RecipeDisplay recipe={recipe} session={session} />}
    </div>
  );
}