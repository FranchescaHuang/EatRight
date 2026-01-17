import { useState, useEffect } from 'react';
import { projectId } from '@/utils/supabase/info';
import { Card, CardContent } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Heart } from 'lucide-react';
import { RecipeDisplay } from '@/app/components/RecipeDisplay';
import { toast } from 'sonner';

const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-79f447b3`;

interface FavoritesListProps {
  session: any;
}

export function FavoritesList({ session }: FavoritesListProps) {
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${serverUrl}/favorites`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setFavorites(data.favorites || []);
      } else {
        toast.error('获取收藏列表失败');
      }
    } catch (error) {
      toast.error('获取收藏列表失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">加载中...</p>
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

  if (favorites.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">还没有收藏</h3>
          <p className="text-gray-600">收藏您喜欢的食谱，方便下次查看</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">我的收藏</h2>
          <p className="text-gray-600">共 {favorites.length} 份收藏</p>
        </div>
      </div>

      <div className="space-y-4">
        {favorites.map((recipe) => (
          <div key={recipe.id} onClick={() => setSelectedRecipe(recipe)}>
            <RecipeDisplay recipe={recipe} session={session} showFavoriteButton={false} />
          </div>
        ))}
      </div>
    </div>
  );
}
