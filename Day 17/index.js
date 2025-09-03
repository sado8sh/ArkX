const express = require('express');
const app = express();
app.use(express.json());
const port = 3000;

let products = [
    { id: 1, name: 'iPhone 12 Pro', price: 1099.99 },
    { id: 2, name: 'Samsung Galaxy S21', price: 999.99 },
    { id: 3, name: 'Sony PlayStation 5', price: 499.99 },
    { id: 4, name: 'MacBook Pro 16', price: 2399.99 },
    { id: 5, name: 'DJI Mavic Air 2', price: 799.99 },
];

// Logger middleware 
const logger = (req, res, next) => {
    const now = new Date();
    console.log(`[${now.toISOString()}] ${req.method} ${req.url}`);
    next();
}
app.use(logger);

// Get all products
app.get('/products', (req, res) => {
    res.json(products);
})

// Search products by name, min and max price
app.get('/products/search', (req, res) => {
    const {q, minPrice, maxPrice} = req.query;
    let results = products;
    if (q) {
        results = results.filter(p => p.name.toLowerCase().includes(q.toLowerCase()))
    }
    if (minPrice) {
        results = results.filter(p => p.price >= parseFloat(minPrice))
    }
    if (maxPrice) {
        results = results.filter(p => p.price <= parseFloat(maxPrice))
    }
    res.json(results)
})

// Get a product by ID
app.get('/products/:id',(req, res) => {
    const productId = parseInt(req.params.id);
    const product = products.find(p => p.id === productId);
    if (!product) {
        return res.status(404).json({ error: 'Product not found'});
    }
    res.json(product);
})

// Add a new product
app.post('/products', (req, res) => {
    const newProduct = {
        id: products.length + 1,
        name: req.body.name,
        price: parseFloat(req.body.price)
    }
    products.push(newProduct);
    res.status(201).json(newProduct);
})

// Update a product by ID
app.put('/products/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    const product = products.find(p => p.id === productId);
    if (!product){
        return res.status(404).json({error: 'Product not found'});
    }
    product.name = req.body.name || product.name;
    product.price = parseFloat(req.body.price) || product.price;
    res.json(product);
})

// Delete a product by ID
app.delete('/products/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    const product = products.find(p => p.id === productId);
    if (!product) {
        return res.status(404).json({error: 'Product not found'});
    }
    products = products.filter(p => p.id !== productId);
    res.status(204).send();
})

// Start the server
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`)
})