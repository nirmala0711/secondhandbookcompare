process.env.NODE_ENV = "test";

const test = require("node:test");
const assert = require("node:assert/strict");
const database = require("../src/config/database");
const {
  getWishlist,
  addWishlistItem,
  deleteWishlistItem,
  clearWishlist,
} = require("../src/controllers/wishlistController");

function createRes() {
  return {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("wishlist operations are isolated by authenticated user", async () => {
  database.isDbConnected = false;
  database.memoryWishlist = [];

  const firstRes = createRes();
  await addWishlistItem(
    { authUser: { id: "user-a" }, body: { title: "Real Book", website: "Example Store", price: 12 } },
    firstRes,
  );

  const secondRes = createRes();
  await addWishlistItem(
    { authUser: { id: "user-b" }, body: { title: "Another Real Book", website: "Example Store", price: 18 } },
    secondRes,
  );

  const getRes = createRes();
  await getWishlist({ authUser: { id: "user-a" } }, getRes);
  assert.equal(getRes.body.items.length, 1);
  assert.equal(getRes.body.items[0].title, "Real Book");

  const forbiddenRes = createRes();
  await deleteWishlistItem(
    { authUser: { id: "user-b" }, params: { id: firstRes.body.item.id } },
    forbiddenRes,
  );
  assert.equal(forbiddenRes.statusCode, 404);

  const clearRes = createRes();
  await clearWishlist({ authUser: { id: "user-a" } }, clearRes);
  assert.equal(database.memoryWishlist.length, 1);
  assert.equal(database.memoryWishlist[0].userId, "user-b");
});
