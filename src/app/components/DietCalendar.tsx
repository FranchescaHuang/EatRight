import { useState, useEffect } from 'react';
import { projectId } from '@/utils/supabase/info';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Flame } from 'lucide-react';
import { RecipeDisplay } from '@/app/components/RecipeDisplay';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/app/components/ui/dialog';
import { toast } from 'sonner';

const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-79f447b3`;

interface DietCalendarProps {
  session: any;
}

export function DietCalendar({ session }: DietCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState<any>({});
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showRecipeSelector, setShowRecipeSelector] = useState(false);
  const [selectedRecipeView, setSelectedRecipeView] = useState<any>(null);

  useEffect(() => {
    fetchCalendarData();
    fetchRecipes();
  }, [currentDate]);

  const fetchCalendarData = async () => {
    try {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;
      
      const response = await fetch(`${serverUrl}/calendar?year=${year}&month=${month}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCalendarData(data.calendar || {});
      }
    } catch (error) {
      console.error('Failed to fetch calendar:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecipes = async () => {
    try {
      const response = await fetch(`${serverUrl}/recipes`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setRecipes(data.recipes || []);
      }
    } catch (error) {
      console.error('Failed to fetch recipes:', error);
    }
  };

  const addRecipeToDate = async (date: string, recipeId: string) => {
    try {
      const response = await fetch(`${serverUrl}/calendar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ date, recipeId })
      });

      if (response.ok) {
        toast.success('食谱已添加到日历');
        fetchCalendarData();
        setShowRecipeSelector(false);
      } else {
        toast.error('添加失败');
      }
    } catch (error) {
      toast.error('添加失败');
    }
  };

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // 添加上个月的日期填充
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // 添加本月的日期
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    
    return days;
  };

  const formatDate = (day: number) => {
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    return `${year}-${month}-${dayStr}`;
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const handleDateClick = (day: number) => {
    const dateStr = formatDate(day);
    setSelectedDate(dateStr);
    
    if (!calendarData[dateStr]) {
      setShowRecipeSelector(true);
    }
  };

  const getRecipeForDate = (day: number) => {
    const dateStr = formatDate(day);
    const recipeId = calendarData[dateStr];
    if (recipeId) {
      return recipes.find(r => r.id === recipeId);
    }
    return null;
  };

  const days = getDaysInMonth();
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4CAF50] mx-auto"></div>
        <p className="mt-4 text-[#666666]">加载中...</p>
      </div>
    );
  }

  if (selectedRecipeView) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => setSelectedRecipeView(null)}>
          ← 返回日历
        </Button>
        <RecipeDisplay recipe={selectedRecipeView} session={session} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8 pt-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-center">
        <div className="inline-flex items-center gap-3 bg-white rounded-[24px] px-6 py-4 shadow-sm border border-gray-100">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handlePrevMonth}
            className="h-10 w-10 rounded-xl hover:bg-gray-100"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </Button>
          <div className="text-[20px] font-bold text-[#333333] min-w-[140px] text-center">
            {currentDate.getFullYear()}年 {currentDate.getMonth() + 1}月
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleNextMonth}
            className="h-10 w-10 rounded-xl hover:bg-gray-100"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <Card className="rounded-[24px] border-gray-100">
        <CardContent className="p-4">
          {/* Week Days Header */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {weekDays.map((day) => (
              <div key={day} className="text-center text-sm font-semibold text-[#666666] py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-2">
            {days.map((day, index) => {
              if (day === null) {
                return <div key={`empty-${index}`} className="aspect-square" />;
              }

              const recipe = getRecipeForDate(day);
              const dateStr = formatDate(day);
              const today = new Date();
              const isToday = 
                day === today.getDate() && 
                currentDate.getMonth() === today.getMonth() && 
                currentDate.getFullYear() === today.getFullYear();

              return (
                <button
                  key={day}
                  onClick={() => handleDateClick(day)}
                  className={`
                    aspect-square rounded-2xl p-2 transition-all
                    ${isToday ? 'ring-2 ring-[#4CAF50]' : ''}
                    ${recipe 
                      ? 'bg-[#4CAF50]/10 hover:bg-[#4CAF50]/20 border-2 border-[#4CAF50]/30' 
                      : 'bg-gray-50 hover:bg-gray-100 border border-gray-200'
                    }
                  `}
                >
                  <div className="flex flex-col h-full">
                    <div className={`text-sm font-semibold ${isToday ? 'text-[#4CAF50]' : 'text-[#333333]'}`}>
                      {day}
                    </div>
                    {recipe && (
                      <div className="flex-1 flex flex-col justify-center items-center mt-1">
                        <Flame className="w-3 h-3 text-[#4CAF50] mb-1" />
                        <div className="text-xs text-[#666666] truncate w-full text-center">
                          {recipe.totalDailyCalories}卡
                        </div>
                      </div>
                    )}
                    {!recipe && (
                      <div className="flex-1 flex items-center justify-center -mt-1">
                        <Plus className="w-4 h-4 text-gray-400" />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recipe Detail Card for Selected Date */}
      {selectedDate && calendarData[selectedDate] && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{selectedDate} 的饮食记录</span>
              <Button 
                size="sm" 
                onClick={() => {
                  const recipe = recipes.find(r => r.id === calendarData[selectedDate]);
                  if (recipe) setSelectedRecipeView(recipe);
                }}
              >
                查看详情
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const recipe = recipes.find(r => r.id === calendarData[selectedDate]);
              if (!recipe) return <p className="text-[#666666]">食谱已删除</p>;
              
              return (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[#666666]">模式</span>
                    <Badge variant="secondary">{recipe.mode}</Badge>
                  </div>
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
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-[#666666] flex items-center gap-1">
                      <Flame className="w-4 h-4" />
                      总热量
                    </span>
                    <span className="font-semibold text-[#4CAF50]">{recipe.totalDailyCalories} 卡</span>
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      )}

      {/* Recipe Selector Dialog */}
      <Dialog open={showRecipeSelector} onOpenChange={setShowRecipeSelector}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>选择食谱添加到 {selectedDate}</DialogTitle>
            <DialogDescription>
              从您的食谱库中选择一份食谱添加到日历
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 mt-4">
            {recipes.length === 0 ? (
              <p className="text-center text-[#666666] py-8">暂无可用食谱</p>
            ) : (
              recipes.map((recipe) => (
                <Card 
                  key={recipe.id} 
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => selectedDate && addRecipeToDate(selectedDate, recipe.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="w-4 h-4 text-[#4CAF50]" />
                        <span className="font-semibold">{new Date(recipe.createdAt).toLocaleDateString('zh-CN')}</span>
                      </div>
                      <Badge variant="secondary">{recipe.mode}</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <span className="text-gray-600">早: </span>
                        <span className="font-medium">{recipe.breakfast.name}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">午: </span>
                        <span className="font-medium">{recipe.lunch.name}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">晚: </span>
                        <span className="font-medium">{recipe.dinner.name}</span>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-1 text-sm">
                      <Flame className="w-3 h-3 text-[#4CAF50]" />
                      <span className="text-[#4CAF50] font-semibold">{recipe.totalDailyCalories} 卡</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}