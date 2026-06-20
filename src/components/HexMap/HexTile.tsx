import { memo } from 'react';
import type { Building, ResourceType, Tile, Worker } from '@/types/game';
import { TERRAIN_COLORS } from '@/data/resources';
import { BUILDINGS } from '@/data/buildings';
import { hexCorners, hexToPixel, HEX_SIZE } from '@/utils/hexGrid';

interface Props {
  tile: Tile;
  building?: Building;
  workers: Worker[];
  isSelected: boolean;
  isMoveTarget: boolean;
  isBuildTarget: boolean;
  hasAdjacentBuilding: boolean;
  onClick: () => void;
  onHover: () => void;
  onLeave: () => void;
}

const RESOURCE_ICON: Record<ResourceType, string> = {
  wood: '🌲',
  stone: '⛰️',
  food: '🌿',
  gold: '✨',
};

export const HexTile = memo(function HexTile({
  tile,
  building,
  workers,
  isSelected,
  isMoveTarget,
  isBuildTarget,
  hasAdjacentBuilding,
  onClick,
  onHover,
  onLeave,
}: Props) {
  const { x, y } = hexToPixel(tile.q, tile.r);
  const colors = TERRAIN_COLORS[tile.terrain];
  const points = hexCorners(x, y);

  let stroke = colors.stroke;
  let strokeWidth = 1;
  let filter = '';
  let fillOpacity = 1;
  let cursor = tile.terrain === 'ocean' ? 'not-allowed' : 'pointer';

  if (isSelected) {
    stroke = '#ffd966';
    strokeWidth = 3;
    filter = 'drop-shadow(0 0 8px rgba(255, 217, 102, 0.9))';
  }

  if (isMoveTarget) {
    stroke = '#4fb3ff';
    strokeWidth = 2.5;
    filter = 'drop-shadow(0 0 6px rgba(79, 179, 255, 0.7))';
  }

  if (isBuildTarget) {
    if (hasAdjacentBuilding || tile.terrain !== 'ocean') {
      stroke = '#ffcc66';
      strokeWidth = 2.5;
    }
    if (!hasAdjacentBuilding && tile.buildingId === null) {
      fillOpacity = 0.6;
    }
  }

  const bCfg = building ? BUILDINGS[building.type] : null;

  return (
    <g
      className="hex-tile-group"
      onClick={onClick}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      style={{ cursor, transition: 'transform 120ms ease' }}
    >
      <polygon
        points={points}
        fill={colors.fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeWidth={strokeWidth}
        style={{
          filter,
          transition: 'fill-opacity 150ms ease, stroke 150ms ease, filter 150ms ease',
        }}
      />

      {tile.resource && tile.resourceAmount > 0 && !building && (
        <text
          x={x}
          y={y - 6}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={18}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          {RESOURCE_ICON[tile.resource]}
        </text>
      )}

      {tile.resource && tile.resourceAmount > 0 && !building && (
        <text
          x={x}
          y={y + 14}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={9}
          fill="#fff"
          stroke="rgba(0,0,0,0.5)"
          strokeWidth={0.3}
          style={{ pointerEvents: 'none', userSelect: 'none', fontWeight: 600 }}
        >
          {tile.resourceAmount}
        </text>
      )}

      {bCfg && (
        <>
          <text
            x={x}
            y={y - 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={24}
            style={{
              pointerEvents: 'none',
              userSelect: 'none',
              filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.5))',
            }}
          >
            {bCfg.icon}
          </text>
          {building!.level > 1 && (
            <text
              x={x + HEX_SIZE * 0.5}
              y={y - HEX_SIZE * 0.5}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={10}
              fill="#fff"
              stroke="rgba(0,0,0,0.5)"
              strokeWidth={0.4}
              style={{ pointerEvents: 'none', userSelect: 'none', fontWeight: 700 }}
            >
              Lv{building!.level}
            </text>
          )}
        </>
      )}

      {workers.length > 0 && (
        <g>
          {workers.slice(0, 3).map((w, i) => {
            const offsetX = (i - (workers.length - 1) / 2) * 12;
            const offsetY = building ? 14 : 4;
            return (
              <g key={w.id}>
                <circle
                  cx={x + offsetX}
                  cy={y + offsetY}
                  r={7.5}
                  fill={w.hasActed ? '#888' : '#ffcc66'}
                  stroke="#0f2744"
                  strokeWidth={1.2}
                  style={{ pointerEvents: 'none' }}
                />
                <text
                  x={x + offsetX}
                  y={y + offsetY + 0.5}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={9}
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >
                  👤
                </text>
              </g>
            );
          })}
          {workers.length > 3 && (
            <text
              x={x}
              y={y + 28}
              textAnchor="middle"
              fontSize={9}
              fill="#fff"
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              +{workers.length - 3}
            </text>
          )}
        </g>
      )}
    </g>
  );
});
