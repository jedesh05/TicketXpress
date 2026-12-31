export default {
  async rewrites() {
    return [{ source: "/api/trains", destination: "http://127.0.0.1:4179/api/trains" }];
  }
};
