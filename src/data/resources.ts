import type { DisasterConfig, ResourceType, TerrainType } from '@/types/game';

export const TERRAIN_COLORS: Record<TerrainType, { fill: string; stroke: string; name: string }> = {
  ocean: { fill: '#3a7bb5', stroke: '#285f8f', name: '深海' },
  beach: { fill: '#e8d090', stroke: '#c9b070', name: '沙滩' },
  grass: { fill: '#6ba35a', stroke: '#4f8040', name: '草地' },
  forest: { fill: '#3e7a47', stroke: '#2c5c33', name: '森林' },
  mountain: { fill: '#8b7d6b', stroke: '#6b5d4b', name: '山地' },
  rock: { fill: '#6d6d6d', stroke: '#4f4f4f', name: '岩地' },
};

export const RESOURCE_INFO: Record<
  ResourceType,
  { name: string; icon: string; color: string }
> = {
  wood: { name: '木材', icon: '🪵', color: '#a0693a' },
  stone: { name: '石材', icon: '🪨', color: '#8a8a8a' },
  food: { name: '粮食', icon: '🌾', color: '#d4a72c' },
  gold: { name: '金币', icon: '🪙', color: '#e8b04c' },
};

export const INITIAL_RESOURCES = {
  wood: 25,
  stone: 15,
  food: 30,
  gold: 10,
};

export const INITIAL_WAREHOUSE_CAPACITY = 100;
export const MAP_RADIUS = 4;

export const DISASTER_TRIGGER_CHANCE = 0.2;

export const DISASTERS: DisasterConfig[] = [
  {
    type: 'storm',
    name: '海上风暴',
    icon: '🌪️',
    weight: 25,
    description: '狂风暴潮席卷岛屿，一座建筑被摧毁！',
  },
  {
    type: 'pest',
    name: '虫害',
    icon: '🐛',
    weight: 25,
    description: '虫群啃食粮仓，粮食损失 15！',
  },
  {
    type: 'earthquake',
    name: '地震',
    icon: '🌋',
    weight: 20,
    description: '大地摇晃，石材损失 10 且一座建筑降级！',
  },
  {
    type: 'harvest',
    name: '丰年',
    icon: '🎉',
    weight: 15,
    description: '风调雨顺大丰收，粮食 +20！',
  },
  {
    type: 'caravan',
    name: '商队到访',
    icon: '🐪',
    weight: 15,
    description: '远方商队带来贸易机会，金币 +15！',
  },
];
