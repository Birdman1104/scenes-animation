import { Container, FederatedPointerEvent, Graphics, Text } from "pixi.js";
import { getSpeedSliderLabelTextConfig } from "../configs/TextConfigs";
import { makeText } from "../utils/functions";

const TRACK_WIDTH = 200;
const TRACK_HEIGHT = 6;
const THUMB_RADIUS = 10;

export class SpeedSlider extends Container {
  private readonly track: Graphics;
  private readonly fill: Graphics;
  private readonly thumb: Graphics;
  private readonly label: Text;
  private isDragging: boolean = false;
  private value: number;

  constructor(private readonly min: number, private readonly max: number, initial: number) {
    super();
    this.value = initial;

    this.label = makeText(getSpeedSliderLabelTextConfig());

    this.track = new Graphics();
    this.track.beginFill(0x2a2a3e);
    this.track.drawRoundedRect(0, -TRACK_HEIGHT / 2, TRACK_WIDTH, TRACK_HEIGHT, TRACK_HEIGHT / 2);
    this.track.endFill();
    this.track.hitArea = this.track.getLocalBounds().pad(0, THUMB_RADIUS);
    this.track.eventMode = "static";
    this.track.cursor = "pointer";

    this.fill = new Graphics();

    this.thumb = new Graphics();
    this.thumb.beginFill(0xffffff);
    this.thumb.drawCircle(0, 0, THUMB_RADIUS);
    this.thumb.endFill();
    this.thumb.eventMode = "static";
    this.thumb.cursor = "pointer";

    this.addChild(this.label, this.track, this.fill, this.thumb);

    this.track.on("pointerdown", this.onPointerDown, this);
    this.thumb.on("pointerdown", this.onPointerDown, this);
    this.on("globalpointermove", this.onPointerMove, this);
    this.eventMode = "static";
    window.addEventListener("pointerup", this.onPointerUp);

    this.redraw();
  }

  getValue(): number {
    return this.value;
  }

  setValue(value: number): void {
    this.value = Math.max(this.min, Math.min(this.max, value));
    this.redraw();
    this.emit("change", this.value);
  }

  destroy(options?: Parameters<Container["destroy"]>[0]): void {
    window.removeEventListener("pointerup", this.onPointerUp);
    super.destroy(options);
  }

  private onPointerDown(event: FederatedPointerEvent): void {
    this.isDragging = true;
    this.updateFromPointer(event);
  }

  private onPointerMove(event: FederatedPointerEvent): void {
    if (this.isDragging) this.updateFromPointer(event);
  }

  private onPointerUp = (): void => {
    this.isDragging = false;
  };

  private updateFromPointer(event: FederatedPointerEvent): void {
    const { x } = this.toLocal(event.global);
    const ratio = Math.max(0, Math.min(1, x / TRACK_WIDTH));
    this.setValue(this.min + ratio * (this.max - this.min));
  }

  private redraw(): void {
    const thumbX = ((this.value - this.min) / (this.max - this.min)) * TRACK_WIDTH;

    this.fill.clear();
    this.fill.beginFill(0x4a90e2);
    this.fill.drawRoundedRect(0, -TRACK_HEIGHT / 2, thumbX, TRACK_HEIGHT, TRACK_HEIGHT / 2);
    this.fill.endFill();

    this.thumb.x = thumbX;
    this.label.text = `Speed: ${this.value.toFixed(2)}x`;
  }
}
