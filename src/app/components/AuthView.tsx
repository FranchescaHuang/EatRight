import React, { useState } from 'react';
import { projectId, publicAnonKey } from '@/utils/supabase/info';
import { createClient } from '@supabase/supabase-js';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Leaf, Apple, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-79f447b3`;

interface AuthViewProps {
  onAuthSuccess: (session: any) => void;
}

export function AuthView({ onAuthSuccess }: AuthViewProps) {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });

  const supabase = createClient(
    `https://${projectId}.supabase.co`,
    publicAnonKey
  );

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginData.email,
        password: loginData.password,
      });

      if (error) throw error;

      if (data.session) {
        toast.success('登录成功！');
        onAuthSuccess(data.session);
      }
    } catch (error: any) {
      toast.error(error.message || '登录失败，请检查邮箱和密码');
    } finally {
      setLoading(false);
    }
  };

  const handleWechatLogin = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'wechat' as any,
        options: {
          redirectTo: window.location.origin
        }
      });

      if (error) throw error;
    } catch (error: any) {
      toast.error('微信登录暂未配置，请使用邮箱登录');
      console.error('WeChat OAuth error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAppleLogin = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: window.location.origin
        }
      });

      if (error) throw error;
    } catch (error: any) {
      toast.error('Apple登录暂未配置，请使用邮箱登录');
      console.error('Apple OAuth error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = () => {
    // 简单的注册逻辑 - 直接创建账号
    toast.info('注册功能开发中，请联系管理员');
  };

  const handleForgotPassword = () => {
    toast.info('忘记密码功能开发中');
  };

  return (
    <div className="min-h-screen flex items-start justify-center p-4 bg-white pt-[15vh]">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-12">
          <div className="w-24 h-24 bg-[#4CAF50] rounded-full flex items-center justify-center mb-5 shadow-lg">
            <Leaf className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-[#4CAF50] mb-2">EatRight</h1>
          <p className="text-sm text-[#666666]"> AI 懂你的身体，更懂怎么吃</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5 mb-5">
          <div>
            <Input
              type="email"
              placeholder="邮箱"
              value={loginData.email}
              onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
              required
              className="h-13 bg-[#F5F5F5] border-0 rounded-xl placeholder:text-gray-400 shadow-sm"
            />
          </div>
          
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="密码"
              value={loginData.password}
              onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              required
              className="h-13 bg-[#F5F5F5] border-0 rounded-xl placeholder:text-gray-400 pr-12 shadow-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          </div>

          <Button 
            type="submit" 
            className="w-full h-13 text-base bg-[#4CAF50] hover:bg-[#45a049] rounded-xl shadow-md text-white"
            disabled={loading}
          >
            {loading ? '登录中...' : '登录'}
          </Button>
        </form>

        {/* Forgot Password & Signup */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-sm text-[#4CAF50] hover:underline font-medium"
          >
            忘记密码
          </button>
          <span className="text-gray-300">|</span>
          <button
            type="button"
            onClick={handleSignup}
            className="text-sm text-[#4CAF50] hover:underline font-medium"
          >
            注册
          </button>
        </div>

        {/* Divider */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-4 text-[#666666]">第三方帐号登录</span>
          </div>
        </div>

        {/* Social Login */}
        <div className="flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={handleWechatLogin}
            disabled={loading}
            className="w-16 h-16 bg-[#09BB07] hover:bg-[#08a306] rounded-full flex items-center justify-center shadow-md transition-all hover:scale-105"
          >
            <svg className="w-8 h-8 text-white" viewBox="0 0 1024 1024" fill="currentColor">
              <path d="M664.250054 368.541681c10.015098 0 19.892049 0.732687 29.67281 1.795902-26.647917-122.810047-159.358451-214.077703-310.826188-214.077703-169.353083 0-308.085774 114.232694-308.085774 259.274068 0 83.708494 46.165436 152.460344 123.281791 205.78483l-30.80868 91.730191 107.688651-53.455469c38.558178 7.53665 69.459978 15.308661 107.924012 15.308661 9.66308 0 19.230993-0.470721 28.752858-1.225921-6.025227-20.36584-9.521864-41.723264-9.521864-63.862493C402.328693 476.632491 517.908047 368.541681 664.250054 368.541681zM498.62897 285.87389c23.200398 0 38.557154 15.120372 38.557154 38.061874 0 22.846334-15.356756 38.156018-38.557154 38.156018-23.107277 0-46.260603-15.309684-46.260603-38.156018C452.368366 300.994262 475.522716 285.87389 498.62897 285.87389zM283.016307 362.090758c-23.107277 0-46.402843-15.309684-46.402843-38.156018 0-22.941502 23.295566-38.061874 46.402843-38.061874 23.081695 0 38.46301 15.120372 38.46301 38.061874C321.479317 346.782098 306.098002 362.090758 283.016307 362.090758zM945.448458 606.151333c0-121.888048-123.258255-221.236753-261.683954-221.236753-146.57838 0-262.015505 99.348706-262.015505 221.236753 0 122.06508 115.437126 221.200938 262.015505 221.200938 30.66644 0 61.617359-7.609305 92.423993-15.262612l84.513836 45.786813-23.178909-76.17082C899.379213 735.776599 945.448458 674.90216 945.448458 606.151333zM598.803483 567.994292c-15.332197 0-30.807656-15.096836-30.807656-30.476331 0-15.190335 15.47546-30.807656 30.807656-30.807656 23.295566 0 38.558178 15.617321 38.558178 30.807656C637.361661 552.897456 622.099049 567.994292 598.803483 567.994292zM768.25071 567.994292c-15.213731 0-30.594225-15.096836-30.594225-30.476331 0-15.190335 15.380494-30.807656 30.594225-30.807656 23.107277 0 38.558178 15.617321 38.558178 30.807656C806.808888 552.897456 791.357987 567.994292 768.25071 567.994292z"/>
            </svg>
          </button>

          <button
            type="button"
            onClick={handleAppleLogin}
            disabled={loading}
            className="w-16 h-16 bg-black hover:bg-gray-800 rounded-full flex items-center justify-center shadow-md transition-all hover:scale-105"
          >
            <svg className="w-8 h-8 text-white" viewBox="0 0 814 1000" fill="currentColor">
              <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57-155.5-127C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}