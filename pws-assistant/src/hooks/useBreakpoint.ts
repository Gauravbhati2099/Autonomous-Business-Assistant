import { useEffect, useState } from "react";

import { BREAKPOINTS } from "../lib/breakpoints";

type BreakpointState = {
  width: number;

  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
};

function getWidth() {
  return window.innerWidth;
}

function createState(width: number): BreakpointState {
  return {
    width,

    isMobile: width < BREAKPOINTS.mobile,

    isTablet:
      width >= BREAKPOINTS.mobile &&
      width < BREAKPOINTS.desktop,

    isDesktop:
      width >= BREAKPOINTS.desktop,
  };
}

export function useBreakpoint() {
  const [state, setState] = useState<BreakpointState>(
    () => createState(getWidth())
  );

  useEffect(() => {
    function handleResize() {
      setState(createState(getWidth()));
    }

    window.addEventListener(
      "resize",
      handleResize
    );

    return () => {
      window.removeEventListener(
        "resize",
        handleResize
      );
    };
  }, []);

  return state;
}