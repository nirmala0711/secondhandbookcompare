const Wishlist = require("../models/Wishlist");
const database = require("../config/database");
const { randomUUID } = require("crypto");

async function getWishlist(req, res) {
  const userId = req.authUser.id;

  const items = database.isDbConnected
    ? await Wishlist.find({ userId })
    : database.memoryWishlist.filter((i) => i.userId === userId);
  return res.json({ success: true, items });
}

async function addWishlistItem(req, res) {
  const userId = req.authUser.id;

  const book = req.body;
  const bookId = book.bookId || book.id || "";

  if (database.isDbConnected) {
    const existingItem = await Wishlist.findOne({
      userId,
      $or: bookId
        ? [{ bookId }]
        : [
            { title: book.title, website: book.website, price: book.price },
          ],
    });
    if (existingItem) return res.json({ success: true, item: existingItem });

    const item = await Wishlist.create({ ...book, bookId, userId });
    return res.json({ success: true, item });
  }

  const duplicate = database.memoryWishlist.find((item) =>
    item.userId === userId &&
    (bookId
      ? item.bookId === bookId
      : item.title === book.title &&
        item.website === book.website &&
        Number(item.price) === Number(book.price))
  );
  if (duplicate) return res.json({ success: true, item: duplicate });

  const newItem = { ...book, bookId, userId, id: `wish-${randomUUID()}` };
  database.memoryWishlist.unshift(newItem);
  return res.json({ success: true, item: newItem });
}

async function deleteWishlistItem(req, res) {
  const id = req.params.id;
  const userId = req.authUser.id;
  if (database.isDbConnected) {
    const deleted = await Wishlist.findOneAndDelete({ _id: id, userId }).catch(() => null);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Wishlist item not found" });
    }
  } else {
    const found = database.memoryWishlist.some(
      (item) => item.userId === userId && (item.id === id || item._id === id),
    );
    if (!found) {
      return res.status(404).json({ success: false, message: "Wishlist item not found" });
    }
    database.memoryWishlist = database.memoryWishlist.filter(
      (item) => item.userId !== userId || (item.id !== id && item._id !== id),
    );
  }
  return res.json({ success: true });
}

async function clearWishlist(req, res) {
  const userId = req.authUser.id;
  if (database.isDbConnected) {
    await Wishlist.deleteMany({ userId });
  } else {
    database.memoryWishlist = database.memoryWishlist.filter(
      (i) => i.userId !== userId,
    );
  }
  return res.json({ success: true });
}

module.exports = {
  getWishlist,
  addWishlistItem,
  deleteWishlistItem,
  clearWishlist,
};
