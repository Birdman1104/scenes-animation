import { CellAlign, CellScale, type ICellConfig, type IRawBounds, type IRawPadding, type IRawPoint } from "./types";
import { Point } from "./utils/geom/Point";
import { Rect } from "./utils/geom/Rect";
import { fillRect, numberToRect, rawToRect } from "./utils/utils";

export class Cell<T> {
  static readonly minSize = 1 / Number.MAX_SAFE_INTEGER;

  private readonly _config: ICellConfig;
  private readonly _name: string;
  private readonly _cells: Cell<T>[];
  private readonly _bounds: Rect;
  private readonly _scale: CellScale;
  private readonly _align: CellAlign;
  private readonly _padding: Rect;
  private readonly _offset: Point;
  private readonly _contents: T[];
  private readonly _cellsByName: Map<string, Cell<T>>;

  constructor(config: ICellConfig) {
    const { name, bounds, cells, scale, align, padding, offset } = config;
    this._config = config;
    this._name = this._getName(name);
    this._scale = this._getScale(scale);
    this._align = this._getAlign(align);
    this._offset = this._getOffset(offset);
    this._contents = this._getContents();
    this._bounds = this._getBounds(bounds);
    this._padding = this._buildPadding(this._getPadding(padding));
    this._cells = this._buildCells(this._getCells(cells));
    this._cellsByName = this._buildNameIndex();
  }

  get config(): ICellConfig {
    return this._config;
  }

  get name(): string {
    return this._name;
  }

  get cells(): Cell<T>[] {
    return this._cells;
  }

  get bounds(): Rect {
    return this._bounds;
  }

  get padding(): Rect {
    return this._padding;
  }

  get scale(): CellScale {
    return this._scale;
  }

  get align(): CellAlign {
    return this._align;
  }

  get contents(): T[] {
    return this._contents;
  }

  get area(): Rect {
    return this._padding;
  }

  get offset(): Point {
    return this._offset;
  }

  getCells(): Cell<T>[] {
    const cells: Cell<T>[] = [this];
    this._cells.forEach((cell) => cells.push(...cell.getCells()));
    return cells;
  }

  getCellByName(name: string): Cell<T> | undefined {
    return this._cellsByName.get(name);
  }

  getCellByContent(content: T): Cell<T> | undefined {
    return this.getCells().find((cell) => cell.contents.includes(content));
  }

  private _buildNameIndex(): Map<string, Cell<T>> {
    const map = new Map<string, Cell<T>>();
    for (const cell of this.getCells()) {
      map.set(cell._name, cell);
    }
    return map;
  }

  private _getName(rawName: string): string {
    return rawName;
  }

  private _getScale(rawScale?: CellScale): CellScale {
    return rawScale ?? CellScale.fit;
  }

  private _getAlign(rawAlign?: CellAlign): CellAlign {
    return rawAlign ?? CellAlign.center;
  }

  private _getOffset(rawOffset?: IRawPoint): Point {
    return rawOffset ? new Point(rawOffset.x ?? 0, rawOffset.y ?? 0) : new Point(0, 0);
  }

  private _getContents(): T[] {
    return [];
  }

  private _getCells(rawCells?: ICellConfig[]): ICellConfig[] {
    return rawCells ?? [];
  }

  private _getBounds(rawBounds?: IRawBounds): Rect {
    const b = rawBounds ? rawToRect(rawBounds) : new Rect(0, 0, Cell.minSize, Cell.minSize);
    const o = this.offset;
    return new Rect(b.x + o.x, b.y + o.y, b.width, b.height);
  }

  private _getPadding(rawPadding?: IRawPadding): Rect {
    return rawPadding
      ? typeof rawPadding === "number"
        ? numberToRect(rawPadding)
        : fillRect(rawPadding)
      : new Rect(0, 0, 1, 1);
  }

  private _buildPadding(padding: Rect): Rect {
    const { x: px, y: py, width: pw, height: ph } = padding;
    const { x: bx, y: by, width: bw, height: bh } = this._bounds;
    return new Rect(bx + px * bw, by + py * bh, bw * pw, bh * ph);
  }

  private _buildCells(rawCells: ICellConfig[]): Cell<T>[] {
    const cells: Cell<T>[] = [];
    const { width: bw, height: bh, left: bl, top: bt } = this.area;
    for (const rawCell of rawCells) {
      const { bounds = { x: 0, y: 0, width: Cell.minSize, height: Cell.minSize } } = rawCell;
      const rawBounds = Object.assign({}, bounds);
      bounds.x = bl + bounds.x * bw;
      bounds.y = bt + bounds.y * bh;
      bounds.width = bounds.width * bw;
      bounds.height = bounds.height * bh;
      const cell = new Cell<T>(rawCell);
      cell.config.bounds = rawBounds;
      cells.push(cell);
    }
    return cells;
  }
}
