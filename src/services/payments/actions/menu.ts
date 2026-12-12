import { createAction } from "@nilejs/nile";
import { Ok } from "@nilejs/nile/fp";
import { categories, menu, milks, sizes, sweetness } from "../modules/menu";

const menuHandler = () => Ok({ menu, categories, sizes, milks, sweetness });

export const menuAction = createAction({
  name: "menu",
  description: "List the menu, categories and drink options",
  handler: menuHandler,
});
