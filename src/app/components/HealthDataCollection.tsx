import { useState } from 'react';
import { projectId } from '@/utils/supabase/info';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/app/components/ui/radio-group';
import { Checkbox } from '@/app/components/ui/checkbox';
import { Textarea } from '@/app/components/ui/textarea';
import { 
  User, Heart, Activity, Ruler, Weight, Calendar, Target, 
  Zap, TrendingUp, Shield, FileUp, ArrowRight, Sparkles
} from 'lucide-react';
import { toast } from 'sonner';

const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-79f447b3`;

interface HealthDataCollectionProps {
  session: any;
  onComplete: () => void;
}

export function HealthDataCollection({ session, onComplete }: HealthDataCollectionProps) {
  const [step, setStep] = useState(1);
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
    dislikes: '',
    allergies: '',
    preferences: '',
  });

  const activityLevels = [
    { value: 'sedentary', label: '久坐', desc: '办公室工作，很少运动' },
    { value: 'light', label: '轻度运动', desc: '每周运动1-3次' },
    { value: 'moderate', label: '中度运动', desc: '每周运动3-5次' },
    { value: 'active', label: '高度活动', desc: '每周运动6-7次或体力工作' },
  ];

  const healthGoals = [
    { id: 'weight-loss', label: '减脂', icon: TrendingUp },
    { id: 'muscle-gain', label: '增肌', icon: Zap },
    { id: 'blood-sugar', label: '血糖平衡', icon: Shield },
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

  const handleNext = () => {
    if (step === 1) {
      if (!healthData.age || !healthData.height || !healthData.weight) {
        toast.error('请填写完整的基本信息');
        return;
      }
    }
    
    if (step === 2) {
      if (healthData.goals.length === 0) {
        toast.error('请至少选择一个健康目标');
        return;
      }
    }
    
    if (step < 3) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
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

      toast.success('健康画像创建成功！');
      onComplete();
    } catch (error) {
      toast.error('保存失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const bmi = calculateBMI();
  const bmiCategory = bmi ? getBMICategory(parseFloat(bmi)) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E8F5E9] via-[#F5F5DC] to-[#C8E6C9] p-4 flex items-center justify-center">
      <div className="w-full max-w-2xl">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                  s === step 
                    ? 'bg-[#4CAF50] text-white scale-110' 
                    : s < step 
                    ? 'bg-[#4CAF50] text-white' 
                    : 'bg-white text-gray-400'
                }`}>
                  {s}
                </div>
                {s < 3 && (
                  <div className={`w-16 h-1 mx-2 rounded ${s < step ? 'bg-[#4CAF50]' : 'bg-gray-300'}`} />
                )}
              </div>
            ))}
          </div>
          <p className="text-center text-[#666666]">
            第 {step} 步，共 3 步
          </p>
        </div>

        <Card className="shadow-2xl border-0">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-[#4CAF50]" />
              <CardTitle className="text-2xl">
                {step === 1 && '基本信息'}
                {step === 2 && '健康目标'}
                {step === 3 && '健康状况'}
              </CardTitle>
            </div>
            <CardDescription>
              {step === 1 && '让我们了解您的基本情况'}
              {step === 2 && '选择您的健康目标，可以多选'}
              {step === 3 && '告诉我们您的健康状况，以便提供精准建议'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age" className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#4CAF50]" />
                      年龄（岁）
                    </Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="例如: 25"
                      value={healthData.age}
                      onChange={(e) => setHealthData({ ...healthData, age: e.target.value })}
                      className="h-12"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#4CAF50]" />
                      性别
                    </Label>
                    <RadioGroup value={healthData.gender} onValueChange={(value) => setHealthData({ ...healthData, gender: value })}>
                      <div className="flex gap-4 h-12 items-center">
                        <Label className="flex items-center space-x-2 cursor-pointer">
                          <RadioGroupItem value="male" />
                          <span>男</span>
                        </Label>
                        <Label className="flex items-center space-x-2 cursor-pointer">
                          <RadioGroupItem value="female" />
                          <span>女</span>
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="height" className="flex items-center gap-2">
                      <Ruler className="w-4 h-4 text-[#4CAF50]" />
                      身高（cm）
                    </Label>
                    <Input
                      id="height"
                      type="number"
                      placeholder="例如: 170"
                      value={healthData.height}
                      onChange={(e) => setHealthData({ ...healthData, height: e.target.value })}
                      className="h-12"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="weight" className="flex items-center gap-2">
                      <Weight className="w-4 h-4 text-[#4CAF50]" />
                      体重（kg）
                    </Label>
                    <Input
                      id="weight"
                      type="number"
                      placeholder="例如: 65"
                      value={healthData.weight}
                      onChange={(e) => setHealthData({ ...healthData, weight: e.target.value })}
                      className="h-12"
                      required
                    />
                  </div>

                  {bmi && (
                    <div className="space-y-2 md:col-span-2">
                      <Label className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-[#4CAF50]" />
                        BMI 指数
                      </Label>
                      <div className="flex items-center gap-3 h-12 px-4 border rounded-md bg-[#E8F5E9]">
                        <span className="font-semibold text-xl text-[#333333]">{bmi}</span>
                        <Badge className={bmiCategory?.color}>
                          {bmiCategory?.text}
                        </Badge>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <Label>活动量评估</Label>
                  <RadioGroup value={healthData.activityLevel} onValueChange={(value) => setHealthData({ ...healthData, activityLevel: value })}>
                    <div className="space-y-3">
                      {activityLevels.map((level) => (
                        <Label
                          key={level.value}
                          className={`flex items-start space-x-3 border-2 rounded-lg p-4 cursor-pointer transition-all ${
                            healthData.activityLevel === level.value 
                              ? 'border-[#4CAF50] bg-[#E8F5E9]' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <RadioGroupItem value={level.value} className="mt-1" />
                          <div className="flex-1">
                            <div className="font-semibold text-[#333333]">{level.label}</div>
                            <p className="text-sm text-[#666666]">{level.desc}</p>
                          </div>
                        </Label>
                      ))}
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="occupation">职业（选填）</Label>
                  <Input
                    id="occupation"
                    placeholder="例如: 程序员、教师、销售等"
                    value={healthData.occupation}
                    onChange={(e) => setHealthData({ ...healthData, occupation: e.target.value })}
                    className="h-12"
                  />
                </div>
              </>
            )}

            {/* Step 2: Goals */}
            {step === 2 && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {healthGoals.map((goal) => {
                    const Icon = goal.icon;
                    const isSelected = healthData.goals.includes(goal.id);
                    return (
                      <div
                        key={goal.id}
                        onClick={() => toggleGoal(goal.id)}
                        className={`border-2 rounded-xl p-6 cursor-pointer transition-all ${
                          isSelected 
                            ? 'border-[#4CAF50] bg-[#E8F5E9] shadow-md' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            isSelected ? 'bg-[#4CAF50]' : 'bg-gray-100'
                          }`}>
                            <Icon className={`w-6 h-6 ${isSelected ? 'text-white' : 'text-gray-400'}`} />
                          </div>
                          <span className="font-semibold text-lg text-[#333333]">{goal.label}</span>
                        </div>
                        {isSelected && (
                          <div className="ml-15 text-sm text-[#4CAF50]">✓ 已选择</div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {healthData.goals.length > 0 && (
                  <div className="bg-[#E8F5E9] border border-[#C8E6C9] rounded-lg p-4">
                    <p className="text-sm text-[#333333]">
                      <strong>已选择目标：</strong>
                      {healthData.goals.map(g => healthGoals.find(hg => hg.id === g)?.label).join('、')}
                    </p>
                  </div>
                )}
              </>
            )}

            {/* Step 3: Health Conditions */}
            {step === 3 && (
              <>
                <div className="space-y-3">
                  <Label className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-[#4CAF50]" />
                    健康状况（可多选）
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {commonDiseases.map((disease) => (
                      <Badge
                        key={disease}
                        variant={healthData.diseases.includes(disease) ? 'default' : 'outline'}
                        className="cursor-pointer hover:opacity-80 transition-opacity py-2 px-4"
                        onClick={() => toggleDisease(disease)}
                      >
                        {disease}
                      </Badge>
                    ))}
                  </div>

                  {healthData.diseases.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-3">
                      <p className="text-sm text-amber-800">
                        <strong>已选择：</strong>{healthData.diseases.join('、')}。
                        我们会根据您的健康状况自动调整食谱建议，避免不适宜的食材。
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <Label htmlFor="dislikes">不喜欢/不吃的食物（选填）</Label>
                  <Textarea
                    id="dislikes"
                    placeholder="我不爱吃秋葵、香菜、芹菜、苦瓜等"
                    value={healthData.dislikes}
                    onChange={(e) => setHealthData({ ...healthData, dislikes: e.target.value })}
                    rows={2}
                    className="resize-none"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="allergies">过敏信息（选填）</Label>
                  <Textarea
                    id="allergies"
                    placeholder="我对麸质过敏、对海鲜过敏、对花生过敏等"
                    value={healthData.allergies}
                    onChange={(e) => setHealthData({ ...healthData, allergies: e.target.value })}
                    rows={2}
                    className="resize-none"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="preferences">其他偏好或备注（选填）</Label>
                  <Textarea
                    id="preferences"
                    placeholder="最近胃口不好，想吃酸爽但不升糖的；喜欢清淡口味等"
                    value={healthData.preferences}
                    onChange={(e) => setHealthData({ ...healthData, preferences: e.target.value })}
                    rows={3}
                    className="resize-none"
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <FileUp className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-blue-900 mb-1">AI 体检报告解析（会员专享）</h4>
                      <p className="text-sm text-blue-700">
                        升级为Pro会员后，可上传体检报告，AI将自动解析甘油三酯、血糖、尿酸等指标，
                        提供更精准的饮食建议。
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              {step > 1 && (
                <Button 
                  variant="outline" 
                  onClick={() => setStep(step - 1)}
                  className="flex-1 h-12"
                >
                  上一步
                </Button>
              )}
              <Button 
                onClick={handleNext} 
                disabled={loading}
                className="flex-1 h-12 text-base"
              >
                {loading ? '保存中...' : step === 3 ? '完成设置' : '下一步'}
                {step < 3 && <ArrowRight className="w-4 h-4 ml-2" />}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}