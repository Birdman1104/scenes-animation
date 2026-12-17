import { align, Cell, CellScale, fit, type ICellConfig, type IDimension } from "./grid-core";
import { Container, type Rectangle } from "pixi.js";
import { PixiGridDebugger } from "./debugger";
import type { IContent, IPixiChild, IPixiGrid } from "./types";

export abstract class PixiGrid extends Container implements IPixiGrid {
  grid!: Cell<IContent>;
  private _debugger: PixiGridDebugger;

  constructor() {
    super();
    this._debugger = new PixiGridDebugger(this);
    this._internalBuild(this.getGridConfig());
  }

  rebuild(config?: ICellConfig): void {
    const cells = this.grid.getCells();
    this._internalBuild(config ?? this.grid.config);
    cells.forEach((cell) => cell.contents.forEach((content) => this._rebuildContent(cell.name, content)));
  }

  protected getCellByName(name: string): Cell<IContent> | undefined {
    return this.grid.getCellByName(name);
  }

  protected getCellByContent(content: IContent): Cell<IContent> | undefined {
    return this.grid.getCellByContent(content);
  }

  protected setChild(cellName: string, child: IPixiChild): this {
    this.addChild(child);
    child.preBuild && child.preBuild();
    this._patchChildDestroy(child);
    this._rebuildContent(cellName, child);
    child.postBuild && child.postBuild();
    this._debugger.bringToTop();
    return this;
  }

  protected rebuildChild(child: IPixiChild, cellName?: string): this {
    const cell = this.getCellByContent(child);
    if (cell === undefined) {
      throw new Error(`No cell found with ${child}`);
    }
    if (cellName === undefined) {
      cellName = cell.name;
    }
    this.removeContent(child);
    this._rebuildContent(cellName, child);
    return this;
  }

  protected addContent(child: IPixiChild, cell: Cell<IContent>): void {
    cell.contents.push(child);
  }

  protected removeContent(child: IPixiChild): void {
    const cell = this.getCellByContent(child);
    if (cell === undefined) {
      return;
    }
    cell.contents.splice(cell.contents.indexOf(child), 1);
  }

  private _patchChildDestroy(child: IPixiChild): void {
    const childDestroy = child.destroy;
    child.destroy = (...args: unknown[]) => {
      childDestroy.call(child, ...args);
      this.removeContent(child);
    };
  }

  private _internalBuild(config: ICellConfig): void {
    this.grid = new Cell(config);
    this._debugger.clear();
    this._debugger.draw(this.grid);
    this._debugger.bringToTop();
  }

  private _rebuildContent(cellName: string, child: IContent): void {
    const cell = this.grid.getCellByName(cellName);
    if (cell === undefined) {
      throw new Error(`No cell found with name ${cellName}`);
    }
    this.removeContent(child);
    this.addContent(child, cell);
    this._resetContent(child, cell);
    this._adjustContent(child, cell);
  }

  private _adjustContent(child: IContent, cell: Cell<IContent>): void {
    child instanceof PixiGrid ? this._adjustGridChild(child, cell) : this._adjustChild(child, cell);
  }

  private _adjustGridChild(child: PixiGrid, cell: Cell<IContent>): void {
    const gridConfig = child.getGridConfig();
    gridConfig.bounds = cell.area;
    child.rebuild(gridConfig);
  }

  private _adjustChild(child: IPixiChild, cell: Cell<IContent>): void {
    const childBounds = child.getBounds();
    const worldScaleX = child.worldTransform.a / child.localTransform.a;
    const worldScaleY = child.worldTransform.d / child.localTransform.d;
    this._scaleContent(child, cell, childBounds, worldScaleX, worldScaleY);
    this._positionContent(child, cell, childBounds, worldScaleX, worldScaleY);
  }

  private _scaleContent(
    child: IPixiChild,
    cell: Cell<IContent>,
    childBounds: Rectangle,
    worldScaleX: number,
    worldScaleY: number,
  ): void {
    switch (cell.scale) {
      case CellScale.none:
        break;
      case CellScale.custom:
        if (!child.resize) {
          throw new Error("resize() function does not implemented");
        }
        child.resize(cell.area.width, cell.area.height);
        break;
      default: {
        const childDimensions: IDimension = {
          width: childBounds.width / worldScaleX,
          height: childBounds.height / worldScaleY,
        };
        const scale = fit(childDimensions, cell.area, cell.scale);
        child.scale.set(scale.x, scale.y);
      }
    }
  }

  private _positionContent(
    child: IPixiChild,
    cell: Cell<IContent>,
    childBounds: Rectangle,
    worldScaleX: number,
    worldScaleY: number,
  ): void {
    const childDimensions: IDimension = {
      width: (childBounds.width / worldScaleX) * child.scale.x,
      height: (childBounds.height / worldScaleY) * child.scale.y,
    };
    const pos = align(childDimensions, cell.area, cell.align);
    child.position.set(pos.x, pos.y);
    child.x -= (childBounds.x / worldScaleX) * child.scale.x;
    child.y -= (childBounds.y / worldScaleY) * child.scale.y;
  }

  private _resetContent(child: IPixiChild, cell: Cell<IContent>): void {
    child.position.set(0, 0);
    if (cell.scale !== CellScale.none) {
      child.scale.set(1, 1);
    }
    child.updateTransform();
  }

  abstract getGridConfig(): ICellConfig;
}
