import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  parsePagination,
  buildPaginationMeta,
} from "../src/utils/pagination";

describe("pagination utils", () => {
  it("returns paginate false when page/limit absent", () => {
    assert.deepEqual(parsePagination({}), { paginate: false });
    assert.deepEqual(parsePagination({ page: "", limit: "" }), {
      paginate: false,
    });
  });

  it("parses page and limit with caps", () => {
    assert.deepEqual(parsePagination({ page: "2", limit: "10" }), {
      paginate: true,
      page: 2,
      limit: 10,
      offset: 10,
    });

    assert.deepEqual(parsePagination({ page: "1", limit: "999" }), {
      paginate: true,
      page: 1,
      limit: 100,
      offset: 0,
    });
  });

  it("builds pagination metadata", () => {
    assert.deepEqual(buildPaginationMeta({ page: 1, limit: 10, total: 25 }), {
      page: 1,
      limit: 10,
      total: 25,
      totalPages: 3,
    });
  });
});
