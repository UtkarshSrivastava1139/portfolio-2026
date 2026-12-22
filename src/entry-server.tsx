import { StrictMode } from "react";
import { Writable } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router";
import { App } from "./App";
import "./index.css";

export function render(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let html = "";
    const writable = new Writable({
      write(
        chunk: Buffer | string,
        _encoding: BufferEncoding,
        callback: () => void,
      ) {
        html += chunk.toString();
        callback();
      },
    });
    writable.on("finish", () => resolve(html));
    writable.on("error", reject);

    const { pipe } = renderToPipeableStream(
      <StrictMode>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </StrictMode>,
      {
        onAllReady() {
          pipe(writable);
        },
        onShellError(err) {
          reject(err);
        },
        onError(err) {
          console.error(err);
        },
      },
    );
  });
}
