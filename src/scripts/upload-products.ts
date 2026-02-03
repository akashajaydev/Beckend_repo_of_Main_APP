import products from '../../../products.json';
import { Product } from '../api/products/models';

async function execute() {
  console.log("uploading products")
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log("Done")
}

const scriptUploadProducts = { execute };
export default scriptUploadProducts;
