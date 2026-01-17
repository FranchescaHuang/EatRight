import { useState, useEffect } from 'react';
import { projectId } from '@/utils/supabase/info';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Textarea } from '@/app/components/ui/textarea';
import { Badge } from '@/app/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/app/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Edit, Calendar, Ruler, Weight, Activity, Heart, Target, Zap, TrendingDown, LineChart, User, Gauge } from 'lucide-react';
import { toast } from 'sonner';

const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-79f447b3`;

interface EditHealthDataDialogProps {
  session: any;
  profile: any;
  onSave: () => void;
}

export function EditHealthDataDialog({ session, profile, onSave }: EditHealthDataDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [healthData, setHealthData] = useState({
    age: '',
    gender: 'male',
    height: '',
    weight: '',
    activityLevel: 'sedentary',
    occupation: '',
    goals: [] as string[],
    diseases: [] as string[],
    preferences: '',
    dislikes: '',
    allergies: '',
  });

  useEffect(() => {
    if (profile && open) {
      setHealthData({
        age: profile.age?.toString() || '',
        gender: profile.gender || 'male',
        height: profile.height?.toString() || '',
        weight: profile.weight?.toString() || '',
        activityLevel: profile.activityLevel || 'sedentary',
        occupation: profile.occupation || '',
        goals: profile.goals || [],
        diseases: profile.diseases || [],
        preferences: profile.preferences || '',
        dislikes: profile.dislikes || '',
        allergies: profile.allergies || '',
      });
    }
  }, [profile, open]);

  const activityLevels = [
    { value: 'sedentary', label: '久坐', desc: '办公室工作，很少运动' },
    { value: 'light', label: '轻度运动', desc: '每周运动1-3次' },
    { value: 'moderate', label: '中度运动', desc: '每周运动3-5次' },
    { value: 'active', label: '高度活动', desc: '每周运动6-7次或体力工作' },
  ];

  const healthGoals = [
    { id: 'weight-loss', label: '减脂', icon: TrendingDown },
    { id: 'muscle-gain', label: '增肌', icon: Zap },
    { id: 'blood-sugar', label: '血糖平衡', icon: LineChart },
    { id: 'maintain-weight', label: '维持体重', icon: Target },
  ];

  const commonDiseases = ['高血压', '糖尿病', '高血脂', '痛风', '心脏病', '肾病', '脂肪肝', '高尿酸'];

  const toggleGoal = (goalId: string) => {
    setHealthData(prev => ({
      ...prev,
      goals: prev.goals.includes(goalId)
        ? prev.goals.filter(g => g !== goalId)
        : [...prev.goals, goalId]
    }));
  };

  const toggleDisease = (disease: string) => {
    setHealthData(prev => ({
      ...prev,
      diseases: prev.diseases.includes(disease)
        ? prev.diseases.filter(d => d !== disease)
        : [...prev.diseases, disease]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!healthData.age || !healthData.height || !healthData.weight) {
      toast.error('请填写完整的基本信息');
      return;
    }

    if (healthData.goals.length === 0) {
      toast.error('请至少选择一个健康目标');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${serverUrl}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          age: parseInt(healthData.age),
          gender: healthData.gender,
          height: parseFloat(healthData.height),
          weight: parseFloat(healthData.weight),
          activityLevel: healthData.activityLevel,
          occupation: healthData.occupation,
          goals: healthData.goals,
          diseases: healthData.diseases,
          preferences: healthData.preferences,
          dislikes: healthData.dislikes,
          allergies: healthData.allergies,
          onboarded: true
        })
      });

      if (!response.ok) {
        throw new Error('保存失败');
      }

      toast.success('健康信息更新成功！');
      setOpen(false);
      onSave();
    } catch (error) {
      toast.error('保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const calculateBMI = () => {
    const h = parseFloat(healthData.height);
    const w = parseFloat(healthData.weight);
    if (h && w && h > 0) {
      const bmi = w / ((h / 100) ** 2);
      return bmi.toFixed(1);
    }
    return null;
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { text: '偏瘦', color: 'bg-blue-100 text-blue-700' };
    if (bmi < 24) return { text: '正常', color: 'bg-green-100 text-green-700' };
    if (bmi < 28) return { text: '偏胖', color: 'bg-orange-100 text-orange-700' };
    return { text: '肥胖', color: 'bg-red-100 text-red-700' };
  };

  const bmi = calculateBMI();
  const bmiCategory = bmi ? getBMICategory(parseFloat(bmi)) : null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit className="w-4 h-4 mr-2" />
          编辑
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-full w-full h-full max-h-full m-0 p-0 rounded-none bg-[#F8FBF8]">
        <div className="h-full overflow-y-auto">
          <div className="max-w-2xl mx-auto px-4 py-6">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-xl">编辑健康信息</DialogTitle>
              <DialogDescription>
                更新您的健康数据以获得更精准的饮食建议
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <div className="bg-white rounded-2xl p-5 space-y-4 shadow-sm">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[#4CAF50]" />
                  基本信息
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-age">年龄（岁）</Label>
                    <Input
                      id="edit-age"
                      type="number"
                      value={healthData.age}
                      onChange={(e) => setHealthData({ ...healthData, age: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-gender">性别</Label>
                    <Select value={healthData.gender} onValueChange={(value) => setHealthData({ ...healthData, gender: value })}>
                      <SelectTrigger id="edit-gender">
                        <SelectValue placeholder="选择性别" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">男</SelectItem>
                        <SelectItem value="female">女</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-height">身高（cm）</Label>
                    <Input
                      id="edit-height"
                      type="number"
                      value={healthData.height}
                      onChange={(e) => setHealthData({ ...healthData, height: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-weight">体重（kg）</Label>
                    <Input
                      id="edit-weight"
                      type="number"
                      value={healthData.weight}
                      onChange={(e) => setHealthData({ ...healthData, weight: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Activity Level */}
              <div className="bg-white rounded-2xl p-5 space-y-3 shadow-sm">
                <Label className="font-semibold text-gray-900 text-base flex items-center gap-2">
                  <Gauge className="w-5 h-5 text-[#4CAF50]" />
                  活动量评估
                </Label>
                <RadioGroup value={healthData.activityLevel} onValueChange={(value) => setHealthData({ ...healthData, activityLevel: value })}>
                  <div className="grid grid-cols-2 gap-3">
                    {activityLevels.map((level) => (
                      <Label
                        key={level.value}
                        className={`flex items-start space-x-3 border-2 rounded-lg p-3 cursor-pointer transition-all ${
                          healthData.activityLevel === level.value 
                            ? 'border-[#4CAF50] bg-[#E8F5E9]' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <RadioGroupItem value={level.value} className="mt-1" />
                        <div className="flex-1">
                          <div className="font-semibold text-sm text-[#333333]">{level.label}</div>
                          <p className="text-xs text-[#666666]">{level.desc}</p>
                        </div>
                      </Label>
                    ))}
                  </div>
                </RadioGroup>
              </div>

              {/* Health Goals */}
              <div className="bg-white rounded-2xl p-5 space-y-3 shadow-sm">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#4CAF50]" />
                  健康目标（可多选）
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {healthGoals.map((goal) => {
                    const Icon = goal.icon;
                    const isSelected = healthData.goals.includes(goal.id);
                    return (
                      <div
                        key={goal.id}
                        onClick={() => toggleGoal(goal.id)}
                        className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                          isSelected 
                            ? 'border-[#4CAF50] bg-[#E8F5E9]' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isSelected ? 'bg-[#4CAF50]' : 'bg-gray-100'
                          }`}>
                            <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-gray-400'}`} />
                          </div>
                          <span className="font-semibold text-sm text-[#333333]">{goal.label}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Health Conditions */}
              <div className="bg-white rounded-2xl p-5 space-y-3 shadow-sm">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-[#4CAF50]" />
                  健康状况（可多选）
                </h3>
                <div className="flex flex-wrap gap-2">
                  {commonDiseases.map((disease) => (
                    <Badge
                      key={disease}
                      variant={healthData.diseases.includes(disease) ? 'default' : 'outline'}
                      className="cursor-pointer hover:opacity-80 transition-opacity py-2 px-3"
                      onClick={() => toggleDisease(disease)}
                    >
                      {disease}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Dislikes */}
              <div className="bg-white rounded-2xl p-5 space-y-3 shadow-sm">
                <Label htmlFor="edit-dislikes">不喜欢/不吃的食物（选填）</Label>
                <Textarea
                  id="edit-dislikes"
                  placeholder="我不爱吃秋葵、香菜、芹菜、苦瓜"
                  value={healthData.dislikes}
                  onChange={(e) => setHealthData({ ...healthData, dislikes: e.target.value })}
                  rows={2}
                  className="resize-none"
                />
              </div>

              {/* Allergies */}
              <div className="bg-white rounded-2xl p-5 space-y-3 shadow-sm">
                <Label htmlFor="edit-allergies">过敏信息（选填）</Label>
                <Textarea
                  id="edit-allergies"
                  placeholder="我对麸质过敏、对海鲜过敏、对花生过敏等"
                  value={healthData.allergies}
                  onChange={(e) => setHealthData({ ...healthData, allergies: e.target.value })}
                  rows={2}
                  className="resize-none"
                />
              </div>

              {/* Preferences */}
              <div className="bg-white rounded-2xl p-5 space-y-3 shadow-sm">
                <Label htmlFor="edit-preferences">其他偏好或备注（选填）</Label>
                <Textarea
                  id="edit-preferences"
                  placeholder="我最近胃口不好，想吃酸爽但不升糖的，喜欢清淡的口味"
                  value={healthData.preferences}
                  onChange={(e) => setHealthData({ ...healthData, preferences: e.target.value })}
                  rows={3}
                  className="resize-none"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pb-6">
                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="flex-1 h-12 rounded-xl">
                  取消
                </Button>
                <Button type="submit" disabled={loading} className="flex-1 h-12 rounded-xl bg-[#4CAF50] hover:bg-[#45a049]">
                  {loading ? '保存中...' : '保存'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}