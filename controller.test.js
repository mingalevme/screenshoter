jest.mock('puppeteer-core', () => ({ KnownDevices: {} }));
jest.mock('puppeteer-autoscroll-down', () => ({}));

const controller = require('./controller');

test.each([false, true])('releases the context if opening a page fails (close fails: %s)', async (closeFails) => {
    const close = jest.fn(async () => {
        if (closeFails) throw new Error('browser already gone');
    });
    const browser = {
        version: async () => 'Chrome/test',
        userAgent: async () => 'HeadlessChrome/test',
        createBrowserContext: async () => ({
            newPage: async () => { throw new Error('page unavailable'); },
            close,
        }),
    };
    const res = { status: jest.fn().mockReturnThis(), end: jest.fn() };

    await controller(browser, { query: { url: 'http://127.0.0.1/' } }, res, null);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.end).toHaveBeenCalledTimes(1);
    expect(res.end).toHaveBeenCalledWith('Error while creating a new page: page unavailable');
    expect(close).toHaveBeenCalledTimes(1);
});
