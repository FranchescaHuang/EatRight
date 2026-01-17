import { useState, useEffect } from 'react';
import { projectId } from '@/utils/supabase/info';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { 
  User, Crown, LogOut, Trash2, Settings, Globe, 
  ChevronRight, Zap, Star, Shield, Edit, Activity,
  Calendar, Ruler, Weight, Heart, Target, Lock, Bell, HelpCircle, Mail, Info
} from 'lucide-react';
import { toast } from 'sonner';
import { EditHealthDataDialog } from '@/app/components/EditHealthDataDialog';
import { RecipeDisplay } from '@/app/components/RecipeDisplay';

const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-79f447b3`;

interface ProfileSettingsProps {
  session: any;
  onSignOut: () => void;
  membership: any;
}

export function ProfileSettings({ session, onSignOut, membership }: ProfileSettingsProps) {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);

  useEffect(() => {
    fetchProfile();
    fetchFavorites();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch(`${serverUrl}/profile`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data.profile);
      }
    } catch (error) {
      toast.error('获取用户资料失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    try {
      const response = await fetch(`${serverUrl}/favorites`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setFavorites(data.favorites || []);
      }
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
    }
  };

  const calculateBMI = () => {
    if (profile?.height && profile?.weight) {
      const bmi = profile.weight / ((profile.height / 100) ** 2);
      return bmi.toFixed(1);
    }
    return null;
  };

  const bmi = calculateBMI();

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4CAF50] mx-auto"></div>
        <p className="mt-4 text-[#666666]">加载中...</p>
      </div>
    );
  }

  // 收藏夹页面
  if (showFavorites) {
    if (selectedRecipe) {
      return (
        <div className="max-w-3xl mx-auto space-y-4">
          <Button variant="ghost" onClick={() => setSelectedRecipe(null)}>
            ← 返回收藏夹
          </Button>
          <RecipeDisplay recipe={selectedRecipe} session={session} />
        </div>
      );
    }

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center mb-6">
          <Button variant="ghost" onClick={() => setShowFavorites(false)} className="mr-4">
            ← 返回
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-[#333333]">收藏夹</h2>
            <p className="text-[#666666]">共 {favorites.length} 份收藏</p>
          </div>
        </div>

        {favorites.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">还没有收藏</h3>
              <p className="text-gray-600">快去收藏您喜欢的食谱吧！</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((recipe) => (
              <Card 
                key={recipe.id} 
                className="hover:shadow-lg transition-shadow cursor-pointer" 
                onClick={() => setSelectedRecipe(recipe)}
              >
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
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 设置菜单页面
  if (showSettings) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center mb-6">
          <Button variant="ghost" onClick={() => setShowSettings(false)} className="mr-4">
            ← 
          </Button>
         
        </div>

        <Card>
          <CardContent className="space-y-2 pt-6">
            <Button
              variant="ghost"
              className="w-full justify-between h-14"
            >
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-[#666666]" />
                <span className="text-base">偏好设置</span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#666666]" />
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-between h-14"
            >
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-[#666666]" />
                <span className="text-base">帐号与密码</span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#666666]" />
            </Button>
          </CardContent>
        </Card>

        {/* Sign Out */}
        <Card>
          <CardContent className="pt-6">
            <Button
              variant="ghost"
              className="w-full h-12 bg-white text-red-600 hover:bg-red-50 hover:text-red-700"
              onClick={onSignOut}
            >
              退出登录
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 主页面
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* User Info Card - 更紧凑的设计 */}
      <Card>
        <CardHeader className="pb-2 pt-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="w-4 h-4 text-[#4CAF50]" />
              个人信息
            </CardTitle>
            <EditHealthDataDialog 
              session={session} 
              profile={profile} 
              onSave={fetchProfile}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-2 pb-3">
          <div className="grid grid-cols-3 gap-2">
            {profile?.age && (
              <div>
                <p className="text-[11px] text-[#666666]">年龄</p>
                <p className="font-semibold text-[13px] text-[#333333]">{profile.age} 岁</p>
              </div>
            )}
            {profile?.gender && (
              <div>
                <p className="text-[11px] text-[#666666]">性别</p>
                <p className="font-semibold text-[13px] text-[#333333]">{profile.gender === 'male' ? '男' : '女'}</p>
              </div>
            )}
            {profile?.height && (
              <div>
                <p className="text-[11px] text-[#666666]">身高</p>
                <p className="font-semibold text-[13px] text-[#333333]">{profile.height} cm</p>
              </div>
            )}
            {profile?.weight && (
              <div>
                <p className="text-[11px] text-[#666666]">体重</p>
                <p className="font-semibold text-[13px] text-[#333333]">{profile.weight} kg</p>
              </div>
            )}
            {bmi && (
              <div>
                <p className="text-[11px] text-[#666666]">BMI</p>
                <p className="font-semibold text-[13px] text-[#333333]">{bmi}</p>
              </div>
            )}
            {profile?.activityLevel && (
              <div>
                <p className="text-[11px] text-[#666666]">活动量</p>
                <p className="font-semibold text-[13px] text-[#333333]">
                  {profile.activityLevel === 'sedentary' && '久坐'}
                  {profile.activityLevel === 'light' && '轻度运动'}
                  {profile.activityLevel === 'moderate' && '中度运动'}
                  {profile.activityLevel === 'active' && '高度活动'}
                </p>
              </div>
            )}
          </div>

          {profile?.goals && profile.goals.length > 0 && (
            <div>
              <p className="text-[11px] text-[#666666] mb-1">健康目标</p>
              <div className="flex flex-wrap gap-1">
                {profile.goals.map((goal: string) => (
                  <Badge key={goal} className="bg-[#4CAF50] text-[11px] py-0 px-2 h-5">
                    {goal}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {profile?.diseases && profile.diseases.length > 0 && (
            <div>
              <p className="text-[11px] text-[#666666] mb-1">健康状况</p>
              <div className="flex flex-wrap gap-1">
                {profile.diseases.map((disease: string) => (
                  <Badge key={disease} variant="outline" className="text-[11px] py-0 px-2 h-5">
                    {disease}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 收藏夹、回收站、消息通知 */}
      <Card>
        <CardContent className="space-y-2 pt-6">
          <Button
            variant="ghost"
            className="w-full justify-between h-14"
            onClick={() => setShowFavorites(true)}
          >
            <div className="flex items-center gap-3">
              <Heart className="w-5 h-5 text-[#666666]" />
              <span className="text-base">收藏夹</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{favorites.length}</Badge>
              <ChevronRight className="w-5 h-5 text-[#666666]" />
            </div>
          </Button>

          <Button
            variant="ghost"
            className="w-full justify-between h-14"
          >
            <div className="flex items-center gap-3">
              <Trash2 className="w-5 h-5 text-[#666666]" />
              <span className="text-base">回收站</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#666666]" />
          </Button>

          <Button
            variant="ghost"
            className="w-full justify-between h-14"
          >
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-[#666666]" />
              <span className="text-base">消息通知</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#666666]" />
          </Button>
        </CardContent>
      </Card>

      {/* 设置、帮助中心、关于我们、联系我们 */}
      <Card>
        <CardContent className="space-y-2 pt-6">
          <Button
            variant="ghost"
            className="w-full justify-between h-14"
            onClick={() => setShowSettings(true)}
          >
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-[#666666]" />
              <span className="text-base">设置</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#666666]" />
          </Button>

          <Button
            variant="ghost"
            className="w-full justify-between h-14"
          >
            <div className="flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-[#666666]" />
              <span className="text-base">帮助中心</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#666666]" />
          </Button>

          <Button
            variant="ghost"
            className="w-full justify-between h-14"
          >
            <div className="flex items-center gap-3">
              <Info className="w-5 h-5 text-[#666666]" />
              <span className="text-base">关于我们</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#666666]" />
          </Button>

          <Button
            variant="ghost"
            className="w-full justify-between h-14"
          >
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-[#666666]" />
              <span className="text-base">联系我们</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#666666]" />
          </Button>
        </CardContent>
      </Card>

      {/* Pro Member Banner - 更低调的位置 */}
      {membership?.type === 'pro' ? (
        <Card className="bg-gradient-to-r from-amber-400 to-amber-600 border-0 text-white">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <Crown className="w-6 h-6" />
              <div className="flex-1">
                <p className="font-semibold">Pro 会员</p>
                <p className="text-xs text-amber-100">尊享无限食谱 + AI 报告解析</p>
              </div>
              <Star className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      ) : (
        <Button
          variant="outline"
          className="w-full h-14 border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100"
        >
          <Crown className="w-5 h-5 text-amber-600 mr-2" />
          <span className="text-[#333333]">升级 Pro 会员</span>
        </Button>
      )}
    </div>
  );
}