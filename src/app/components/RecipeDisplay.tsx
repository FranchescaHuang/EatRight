import { useState } from 'react';
import { projectId } from '@/utils/supabase/info';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Separator } from '@/app/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/app/components/ui/dialog';
import { Heart, Sunrise, Sun, Moon, Flame, Scale, AlertCircle, Calendar } from 'lucide-react';
import { toast } from 'sonner';

const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-79f447b3`;

interface RecipeDisplayProps {
  recipe: any;
  session: any;
  showFavoriteButton?: boolean;
}

export function RecipeDisplay({ recipe, session, showFavoriteButton = true }: RecipeDisplayProps) {
  const [isFavorited, setIsFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [showCalendarDialog, setShowCalendarDialog] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');

  const handleFavorite = async () => {
    setFavLoading(true);

    try {
      const method = isFavorited ? 'DELETE' : 'POST';
      const response = await fetch(`${serverUrl}/recipes/${recipe.id}/favorite`, {
        method,
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (!response.ok) {
        throw new Error('操作失败');
      }

      setIsFavorited(!isFavorited);
      toast.success(isFavorited ? '已取消收藏' : '已收藏');
    } catch (error) {
      toast.error('操作失败');
    } finally {
      setFavLoading(false);
    }
  };

  const handleAddToCalendar = async () => {
    if (!selectedDate) {
      toast.error('请选择日期');
      return;
    }

    try {
      const response = await fetch(`${serverUrl}/calendar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ date: selectedDate, recipeId: recipe.id })
      });

      if (response.ok) {
        toast.success('已添加到日历');
        setShowCalendarDialog(false);
        setSelectedDate('');
      } else {
        toast.error('添加失败');
      }
    } catch (error) {
      toast.error('添加失败');
    }
  };

  const MealCard = ({ meal, icon: Icon, iconColor }: { meal: any; icon: any; iconColor: string }) => (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconColor === 'text-yellow-500' ? 'bg-yellow-50' : iconColor === 'text-[#4CAF50]' ? 'bg-green-50' : 'bg-blue-50'}`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
          <span className="font-semibold text-gray-900">{meal.name}</span>
        </div>
        <Badge variant="secondary" className="gap-1 bg-red-50 text-red-700 border-0">
          <Flame className="w-3 h-3" />
          {meal.totalCalories} 卡
        </Badge>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-sm text-gray-700">
            <Scale className="w-4 h-4" />
            食材清单
          </h4>
          <div className="space-y-2">
            {meal.ingredients.map((ingredient: any, index: number) => (
              <div key={index} className="flex justify-between items-center text-sm bg-gray-50 rounded-xl p-3">
                <span className="font-medium text-gray-900">{ingredient.name}</span>
                <div className="flex items-center gap-2 text-gray-600">
                  <span>{ingredient.weight}</span>
                  <span className="text-xs">({ingredient.calories}卡)</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-2 text-sm text-gray-700">烹饪方法</h4>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line bg-orange-50/50 rounded-xl p-3">
            {meal.method}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">您的专属食谱</h2>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Badge className="bg-[#4CAF50]/10 text-[#4CAF50] border-0">{recipe.mode}</Badge>
            <span>总热量: {recipe.totalDailyCalories} 卡/天</span>
          </div>
        </div>
        <div className="flex gap-2">
          {showFavoriteButton && (
            <Button
              variant={isFavorited ? 'default' : 'outline'}
              size="sm"
              onClick={handleFavorite}
              disabled={favLoading}
              className={`gap-2 rounded-xl ${isFavorited ? 'bg-red-500 hover:bg-red-600' : ''}`}
            >
              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
              {isFavorited ? '已收藏' : '收藏'}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCalendarDialog(true)}
            className="gap-2 rounded-xl"
          >
            <Calendar className="w-4 h-4" />
            添加到日历
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {/* 三餐食谱 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MealCard meal={recipe.breakfast} icon={Sunrise} iconColor="text-yellow-500" />
          <MealCard meal={recipe.lunch} icon={Sun} iconColor="text-[#4CAF50]" />
          <MealCard meal={recipe.dinner} icon={Moon} iconColor="text-blue-500" />
        </div>

        {/* 营养建议 */}
        <div className="bg-[#F1F8F4] rounded-2xl p-5 border border-[#4CAF50]/10">
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-gray-900">
            <div className="w-8 h-8 bg-[#4CAF50] rounded-lg flex items-center justify-center">
              <AlertCircle className="w-4 h-4 text-white" />
            </div>
            营养师建议
          </h4>
          <ul className="space-y-2.5">
            {recipe.nutritionTips.map((tip: string, index: number) => (
              <li key={index} className="text-sm text-gray-700 flex items-start gap-3 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4CAF50] mt-2 flex-shrink-0"></span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Add to Calendar Dialog */}
      <Dialog open={showCalendarDialog} onOpenChange={setShowCalendarDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加到日历</DialogTitle>
            <DialogDescription>
              选择要添加此食谱的日期
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                选择日期
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4CAF50] focus:border-transparent"
              />
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowCalendarDialog(false)}
                className="flex-1"
              >
                取消
              </Button>
              <Button
                onClick={handleAddToCalendar}
                className="flex-1 bg-[#4CAF50] hover:bg-[#45a049]"
              >
                确认添加
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}