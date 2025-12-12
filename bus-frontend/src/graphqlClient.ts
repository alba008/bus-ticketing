import { createClient, cacheExchange, fetchExchange } from "urql";

export const client = createClient({
  url: "http://127.0.0.1:8000/graphql",
  exchanges: [cacheExchange, fetchExchange],
  fetchOptions: () => {
    return {
      credentials: "include",
    };
  },
});
