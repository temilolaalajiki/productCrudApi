const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// In-memory storage (data resets when the server restarts)
const products = [];
let nextId = 1;

// Returns a list of validation errors. With partial = true, missing fields are allowed.
function validate(body, partial = false) {
  const errors = [];
  const { name, description, price, quantity } = body;

  if (!partial || name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) errors.push('name must be a non-empty string');
  }
  if (!partial || price !== undefined) {
    if (!Number.isFinite(price) || price < 0) errors.push('price must be a non-negative number');
  }
  if (description !== undefined && typeof description !== 'string') {
    errors.push('description must be a string');
  }
  if (quantity !== undefined && (!Number.isInteger(quantity) || quantity < 0)) {
    errors.push('quantity must be a non-negative integer');
  }
  return errors;
}

const findIndex = (id) => products.findIndex((p) => p.id === Number(id));

// Create product
app.post('/products', (req, res) => {
  const body = req.body || {};
  const errors = validate(body);
  if (errors.length) return res.status(400).json({ errors });

  const { name, description = '', price, quantity = 0 } = body;
  const product = { id: nextId++, name: name.trim(), description, price, quantity };
  products.push(product);
  res.status(201).json(product);
});

// Get all products
app.get('/products', (req, res) => {
  res.json(products);
});

// Get product by ID
app.get('/products/:id', (req, res) => {
  const index = findIndex(req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Product not found' });
  res.json(products[index]);
});

// Update product (only the fields sent are changed)
app.put('/products/:id', (req, res) => {
  const index = findIndex(req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Product not found' });

  const body = req.body || {};
  const errors = validate(body, true);
  if (errors.length) return res.status(400).json({ errors });

  for (const field of ['name', 'description', 'price', 'quantity']) {
    if (body[field] !== undefined) products[index][field] = body[field];
  }
  products[index].name = products[index].name.trim();
  res.json(products[index]);
});

// Delete product
app.delete('/products/:id', (req, res) => {
  const index = findIndex(req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Product not found' });
  products.splice(index, 1);
  res.status(204).send();
});

// Unknown routes
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Errors such as malformed JSON
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ error: err.status ? 'Invalid request body' : 'Server error' });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
