export type IRawPoint = {
  x?: number;
  y?: number;
};

export type IRawRect = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
};

export type IRawBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type IRawPadding = number | IRawRect;

export type IDebug = {
  color?: number;
  fill?: boolean;
};

export type ICellConfig = {
  name: string;
  debug?: IDebug;
  scale?: CellScale;
  align?: CellAlign;
  cells?: ICellConfig[];
  bounds?: IRawBounds;
  padding?: IRawPadding;
  offset?: IRawPoint;
};

export type IDimension = {
  width: number;
  height: number;
};

export enum CellScale {
  none = 1,
  fit = 2,
  fill = 3,
  showAll = 4,
  envelop = 5,
  custom = 6,
}

export enum CellAlign {
  none = 1,
  center = 2,
  centerTop = 3,
  centerBottom = 4,
  leftCenter = 5,
  leftTop = 6,
  leftBottom = 7,
  rightCenter = 8,
  rightTop = 9,
  rightBottom = 10,
}
