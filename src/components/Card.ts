import { animate, JSAnimation } from "animejs";
import { Container, Rectangle, Sprite } from "pixi.js";
import { makeSprite } from "../utils/functions";

const easing = "linear";
const duration = 1000;

export class Card extends Container {
  private readonly card: Sprite;
  private readonly back: Sprite;
  private flipAnimation: JSAnimation | null = null;
  private speed: number = 1;

  public isOpened: boolean = true;

  constructor(cardNumber: number, cardSuit: number) {
    super();
    this.card = makeSprite({ frame: `card_${cardNumber}.png`, atlas: "cards" });
    this.back = makeSprite({ frame: `deck_${cardSuit}.png`, atlas: "cards" });

    this.addChild(this.card, this.back);

    this.back.scale.set(0, 1);
    this.scale.set(0.5);
  }

  public getBounds(): Rectangle {
    return new Rectangle(-this.card.width / 2, -this.card.height / 2, this.card.width, this.card.height);
  }

  setSpeed(speed: number): void {
    this.speed = speed;
    if (this.flipAnimation) this.flipAnimation.speed = speed;
  }

  close(): void {
    this.isOpened = false;
    this.flip(this.card, this.back);
  }

  open(): void {
    this.isOpened = true;
    this.flip(this.back, this.card);
  }

  destroy(options?: Parameters<Container["destroy"]>[0]): void {
    this.flipAnimation?.cancel();
    super.destroy(options);
  }

  private flip(hide: Sprite, show: Sprite): void {
    this.flipAnimation = animate(hide.scale, {
      x: 0,
      y: 1,
      duration,
      easing,
      playbackRate: this.speed,
      onComplete: () => {
        this.flipAnimation = animate(show.scale, {
          x: 1,
          y: 1,
          duration,
          easing,
          playbackRate: this.speed,
          onComplete: () => (this.flipAnimation = null),
        });
      },
    });
  }
}
