import { useLogStore } from "./store";

describe("addEvent", () => {
  beforeEach(() => useLogStore.getState().reset());

  it("adds a picked event, and bumps the count when it is picked again", () => {
    const { addEvent } = useLogStore.getState();
    addEvent("Skeleton Fleet");
    addEvent("Kraken Slain");
    addEvent("skeleton fleet");
    expect(useLogStore.getState().events.map((e) => [e.text, e.count])).toEqual([["Skeleton Fleet", 2], ["Kraken Slain", 1]]);
  });

  it("fills a blank last row instead of leaving it empty", () => {
    const { addEvent } = useLogStore.getState();
    addEvent();
    addEvent("Sea Fort");
    expect(useLogStore.getState().events.map((e) => e.text)).toEqual(["Sea Fort"]);
  });
});
