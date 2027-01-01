/** @vitest-environment jsdom */

import { describe, expect, it } from "vitest";
import { parseRichText, renderRichText } from "./rich-text-canvas";
import {
  RICH_TEXT_HIGHLIGHT_HEIGHT_EM,
  RICH_TEXT_HIGHLIGHT_RADIUS_EM,
  RICH_TEXT_HIGHLIGHT_SPREAD_EM,
  RICH_TEXT_HIGHLIGHT_TOP_OFFSET_EM,
} from "./rich-text-highlight";

describe("parseRichText", () => {
  it("preserves inline background colors", () => {
    const segments = parseRichText(
      '<span style="color: rgb(255, 0, 0); background-color: rgb(255, 255, 0);">Hello</span>',
      "#ffffff",
    );

    expect(segments).toEqual([
      {
        text: "Hello",
        bold: false,
        italic: false,
        underline: false,
        color: "rgb(255, 0, 0)",
        backgroundColor: "rgb(255, 255, 0)",
      },
    ]);
  });

  it("maps mark elements to a default highlight color", () => {
    const [segment] = parseRichText("<mark>Highlighted</mark>", "#ffffff");

    expect(segment.backgroundColor).toBe("yellow");
  });
});

describe("parseRichText line breaks and alignment", () => {
  const text = (html: string) =>
    parseRichText(html, "#fff")
      .map((segment) => segment.text)
      .join("");

  it("breaks lines at the blocks the editor creates on Enter", () => {
    expect(text("one<div>two</div><div>three</div>")).toBe("one\ntwo\nthree");
    expect(text("<div>one</div>two")).toBe("one\ntwo");
  });

  it("keeps blank lines without doubling them", () => {
    expect(text("one<div><br></div><div>two</div>")).toBe("one\n\ntwo");
  });

  it("adds no break around a single block", () => {
    expect(text("<div>one</div>")).toBe("one");
  });

  it("reads per-line alignment", () => {
    const segments = parseRichText(
      '<div style="text-align: left">a</div><div align="right"><b>b</b></div>c',
      "#fff",
    ).filter((segment) => segment.text !== "\n");
    expect(segments.map((segment) => segment.align)).toEqual([
      "left",
      "right",
      undefined,
    ]);
  });
});

describe("renderRichText", () => {
  it("draws each segment in its own font and aligns lines within the box", () => {
    const drawn: Array<{ text: string; x: number; font: string }> = [];
    const ctx = {
      font: "",
      measureText: (text: string) => ({ width: text.length * 10 }),
      fillText: (text: string, x: number) =>
        drawn.push({ text, x, font: ctx.font }),
    } as unknown as CanvasRenderingContext2D;

    renderRichText(
      ctx,
      parseRichText(
        'a<b>b</b><div style="text-align: left">l</div><div style="text-align: right">r</div>',
        "#fff",
      ),
      {
        x: 100,
        y: 0,
        maxWidth: 200,
        fontSize: 20,
        fontFamily: "Inter",
        defaultColor: "#fff",
        lineHeight: 1,
        textAlign: "center",
        fontWeight: 400,
      },
    );

    expect(drawn).toEqual([
      { text: "a", x: 90, font: "normal 400 20px Inter" },
      { text: "b", x: 100, font: "normal 700 20px Inter" },
      { text: "l", x: 0, font: "normal 400 20px Inter" },
      { text: "r", x: 190, font: "normal 400 20px Inter" },
    ]);
  });

  it("draws one rounded highlight run before highlighted text", () => {
    const calls: Array<{
      type: "roundRect" | "fill" | "fillText";
      fillStyle?: string;
      args?: number[];
    }> = [];
    const ctx = {
      font: "",
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 1,
      textBaseline: "alphabetic",
      measureText: (text: string) => ({ width: text.length * 10 }) as TextMetrics,
      beginPath: () => {},
      roundRect: (...args: number[]) => {
        calls.push({ type: "roundRect", args });
      },
      fill: () => {
        calls.push({ type: "fill", fillStyle: String(ctx.fillStyle) });
      },
      fillText: () => {
        calls.push({ type: "fillText", fillStyle: String(ctx.fillStyle) });
      },
      moveTo: () => {},
      lineTo: () => {},
      stroke: () => {},
    } as unknown as CanvasRenderingContext2D;

    const fontSize = 24;
    const highlightSpread = fontSize * RICH_TEXT_HIGHLIGHT_SPREAD_EM;

    renderRichText(
      ctx,
      [
        {
          text: "Hello world",
          bold: false,
          italic: false,
          underline: false,
          color: "#111111",
          backgroundColor: "#ffff00",
        },
      ],
      {
        x: 100,
        y: 20,
        maxWidth: 200,
        fontSize,
        fontFamily: "Inter",
        defaultColor: "#ffffff",
        lineHeight: 1.1,
        textAlign: "center",
      },
    );

    expect(calls.filter((call) => call.type === "roundRect")).toEqual([
      {
        type: "roundRect",
        args: [
          45 - highlightSpread,
          20 + fontSize * RICH_TEXT_HIGHLIGHT_TOP_OFFSET_EM - highlightSpread,
          110 + highlightSpread * 2,
          fontSize * RICH_TEXT_HIGHLIGHT_HEIGHT_EM + highlightSpread * 2,
          fontSize * RICH_TEXT_HIGHLIGHT_RADIUS_EM,
        ],
      },
    ]);
    expect(calls.filter((call) => call.type === "fill")).toEqual([
      { type: "fill", fillStyle: "#ffff00" },
    ]);
    expect(calls.filter((call) => call.type === "fillText")).toHaveLength(3);
  });
});
