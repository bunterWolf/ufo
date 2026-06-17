//@flow
import React from "react";
import { getCurrentWindow } from "@electron/remote";

export default class WindowControls extends React.Component {
  constructor(props: any) {
    super(props);
  }

  render() {
    return (
      <div className="window-controls">
        <button
          key={1}
          className="window-controls__close"
          onClick={() => {
            getCurrentWindow().close();
          }}
        />
        <button
          key={2}
          className="window-controls__minimize"
          onClick={() => {
            getCurrentWindow().minimize();
          }}
        />
        <button
          key={3}
          className="window-controls__maximize"
          onClick={() => {
            getCurrentWindow().maximize();
          }}
        />
      </div>
    );
  }
}
