const start = require("../src/server");

describe("server startup", () => {
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test("starts listening immediately and retries MongoDB connections in the background", async () => {
    jest.useFakeTimers();
    const server = {};
    const appInstance = {
      listen: jest.fn(() => server),
    };
    const connect = jest
      .fn()
      .mockRejectedValueOnce(new Error("connect ECONNREFUSED"))
      .mockResolvedValueOnce();

    const result = start({ appInstance, connect, uri: "mongodb://unavailable", port: 0, retryDelayMs: 100 });

    expect(result).toBe(server);
    expect(appInstance.listen).toHaveBeenCalledWith(0, expect.any(Function));
    expect(connect).toHaveBeenCalledTimes(1);

    await jest.advanceTimersByTimeAsync(100);

    expect(connect).toHaveBeenCalledTimes(2);
  });
});
