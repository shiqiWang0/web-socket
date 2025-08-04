const http = {
  post: async function (url, data = {}, options = {}) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "请求失败");
      }
      return json;
    } catch (err) {
      console.error("HTTP POST 错误:", err);
      throw err;
    }
  },
};

export default http;
