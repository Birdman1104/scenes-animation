import { Cell, type ICellConfig, type IDebug } from "./grid-core";
import { Container, Graphics } from "pixi.js";
import type { IContent } from "./types";

function configHasDebug(config: ICellConfig): boolean {
  if (config.debug) {
    return true;
  }
  return config.cells?.some((cell) => configHasDebug(cell)) ?? false;
}

export class PixiGridDebugger {
  static readonly defaultColor = 0xffffff;

  private _graphics?: PixiGridDebuggerGraphics;

  constructor(private _parent: Container) {}

  bringToTop(): void {
    this._graphics && this._parent.addChild(this._graphics);
  }

  draw(cell: Cell<IContent>, lineWidth = 10, debugConfig?: IDebug): void {
    if (!configHasDebug(cell.config) && !debugConfig) {
      return;
    }

    const { x: bx, y: by, width: bw, height: bh } = cell.bounds;
    const { x: px, y: py, width: pw, height: ph } = cell.area;
    const { debug = debugConfig } = cell.config;
    if (debug) {
      if (!this._graphics) {
        this._graphics = new PixiGridDebuggerGraphics();
        this._parent.addChild(this._graphics);
      }
      const { color, fill } = debug;
      fill
        ? this._graphics.fillRect(px, py, pw, ph, lineWidth * 0.8, color)
        : this._graphics.strokeRect(px, py, pw, ph, lineWidth * 0.8, color);
      this._graphics.strokeRect(bx, by, bw, bh, lineWidth, color);
    }
    cell.cells.forEach((el) => this.draw(el, lineWidth * 0.7, debug));
  }

  clear(): void {
    this._graphics && this._graphics.clear();
  }
}

class PixiGridDebuggerGraphics extends Graphics {
  strokeRect(x: number, y: number, w: number, h: number, lineWidth: number, color = PixiGridDebugger.defaultColor): void {
    this.lineStyle(lineWidth, color, 1);
    this.drawRect(x, y, w, h);
  }

  fillRect(x: number, y: number, w: number, h: number, lineWidth: number, color = PixiGridDebugger.defaultColor): void {
    this.lineStyle(lineWidth, color, 1);
    this.beginFill(color, 0.4);
    this.drawRect(x, y, w, h);
    this.endFill();
  }
}
