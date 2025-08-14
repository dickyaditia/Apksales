document.addEventListener('DOMContentLoaded', () => {
    const formatRupiah = (num) => {
        return 'Rp ' + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    };

    const dateElement = document.getElementById('todayDate');
    const today = new Date();
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    dateElement.textContent = today.toLocaleDateString('en-GB', options);

    const modal = document.getElementById('orderModal');
    document.querySelector('.floating-button button').addEventListener('click', () => {
        modal.classList.remove('hidden');
    });
    document.getElementById('closeModal').addEventListener('click', () => {
        modal.classList.add('hidden');
    });
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.add('hidden');
        }
    });

    document.getElementById('submitOrder').addEventListener('click', () => {
        alert('Order submitted successfully!');
        localStorage.removeItem('sales_order_products');
        modal.classList.add('hidden');
    });

    // Modal tambah produk
    const addProductModal = document.createElement('div');
    addProductModal.id = "addProductModal";
    addProductModal.className = "fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center hidden modal-backdrop";
    addProductModal.innerHTML = `
        <div class="bg-white rounded-xl w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto fade-in">
            <div class="p-4 border-b flex justify-between items-center">
                <h3 class="font-semibold text-lg">Tambah Produk Baru</h3>
                <button id="closeAddProductModal" class="text-gray-500" aria-label="Close Modal">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="p-4">
                <div class="mb-2"><input id="newName" type="text" placeholder="Nama Produk" class="border rounded w-full px-2 py-1"></div>
                <div class="mb-2"><input id="newPrice" type="number" placeholder="Harga" class="border rounded w-full px-2 py-1"></div>
                <div class="mb-1"><input id="newDiscount" type="number" placeholder="Diskon (Rp)" class="border rounded w-full px-2 py-1"></div>
                <small id="newDiscountWarning" class="text-red-500 hidden">Diskon tidak boleh lebih besar dari harga</small>
                <div class="mb-4"><input id="newQty" type="number" placeholder="Kuantitas" value="1" min="1" class="border rounded w-full px-2 py-1"></div>
                <button id="saveNewProductBtn" class="bg-green-500 text-white px-4 py-2 rounded w-full">Simpan Produk</button>
            </div>
        </div>
    `;
    document.body.appendChild(addProductModal);

    // Load data dari localStorage atau pakai default
    let products = JSON.parse(localStorage.getItem('sales_order_products')) || [
        { id: 1, name: 'Coca-Cola 330ml', price: 9500, discount: 0, qty: 1 },
        { id: 2, name: 'Sprite 1.5L', price: 15000, discount: 0, qty: 1 }
    ];

    const main = document.querySelector('main');
    const productSection = document.createElement('section');
    productSection.className = 'mb-6';

    function renderProducts() {
        productSection.innerHTML = '<h2 class="font-semibold text-lg mb-3">Order Items</h2>';

        products.forEach((p, index) => {
            const div = document.createElement('div');
            div.className = 'flex flex-col bg-white rounded-xl shadow-soft p-3 mb-2';
            div.innerHTML = `
                <div class="flex justify-between items-center mb-2">
                    <span>${p.name}</span>
                    <div class="flex items-center space-x-2">
                        <button class="px-2" data-action="dec" data-index="${index}">-</button>
                        <span id="qty-${index}" class="px-2">${p.qty}</span>
                        <button class="px-2" data-action="inc" data-index="${index}">+</button>
                        <button class="text-red-500" data-action="delete" data-index="${index}" aria-label="Hapus Item">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </div>
                <div class="flex flex-col">
                    <label>Diskon (Rp): 
                        <input type="number" min="0" value="${p.discount}" data-index="${index}" data-price="${p.price}" class="border rounded w-20 px-1 discount-input">
                    </label>
                    <small id="warning-${index}" class="text-red-500 hidden">Diskon tidak boleh lebih besar dari harga</small>
                    <div class="flex justify-between mt-1">
                        <span></span>
                        <span id="price-${index}">${formatRupiah((p.price - p.discount) * p.qty)}</span>
                    </div>
                </div>
            `;
            productSection.appendChild(div);
        });

        const addBtn = document.createElement('button');
        addBtn.className = 'bg-blue-500 text-white px-4 py-2 rounded w-full mt-3';
        addBtn.textContent = '➕ Tambah Produk';
        addBtn.addEventListener('click', () => {
            document.getElementById('addProductModal').classList.remove('hidden');
        });
        productSection.appendChild(addBtn);

        const totalDiv = document.createElement('div');
        totalDiv.className = 'p-3 bg-gray-100 rounded-xl font-semibold mt-3';
        totalDiv.innerHTML = `
            <div class="flex justify-between"><span>Subtotal:</span> <span id="subtotalOrder">${formatRupiah(0)}</span></div>
            <div class="flex justify-between"><span>Total Diskon:</span> <span id="totalDiscount">${formatRupiah(0)}</span></div>
            <div class="flex justify-between border-t mt-2 pt-2"><span>Total:</span> <span id="totalOrder">${formatRupiah(0)}</span></div>
        `;
        productSection.appendChild(totalDiv);
        main.appendChild(productSection);

        bindEvents();
        updateTotals();
    }

    function saveData() {
        localStorage.setItem('sales_order_products', JSON.stringify(products));
    }

    function updateTotals() {
        let subtotal = 0;
        let totalDiscount = 0;
        let total = 0;

        products.forEach((p, index) => {
            const itemPrice = p.price * p.qty;
            const itemDiscount = p.discount * p.qty;
            const itemTotal = itemPrice - itemDiscount;

            subtotal += itemPrice;
            totalDiscount += itemDiscount;
            total += itemTotal;

            if (document.getElementById(`price-${index}`)) {
                document.getElementById(`price-${index}`).textContent = formatRupiah(itemTotal);
            }
        });

        if (document.getElementById('subtotalOrder')) {
            document.getElementById('subtotalOrder').textContent = formatRupiah(subtotal);
            document.getElementById('totalDiscount').textContent = formatRupiah(totalDiscount);
            document.getElementById('totalOrder').textContent = formatRupiah(total);
        }

        saveData();
    }

    function bindEvents() {
        document.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', e => {
                const index = parseInt(e.target.closest('button').getAttribute('data-index'));
                const action = e.target.closest('button').getAttribute('data-action');

                if (action === 'inc') {
                    products[index].qty++;
                } else if (action === 'dec' && products[index].qty > 1) {
                    products[index].qty--;
                } else if (action === 'delete') {
                    products.splice(index, 1);
                }

                renderProducts();
            });
        });

        document.querySelectorAll('.discount-input').forEach(input => {
            input.addEventListener('input', e => {
                const index = parseInt(e.target.getAttribute('data-index'));
                const price = parseInt(e.target.getAttribute('data-price'));
                let value = parseInt(e.target.value) || 0;

                const warning = document.getElementById(`warning-${index}`);
                if (value > price) {
                    value = price;
                    e.target.value = price;
                    warning.classList.remove('hidden');
                } else {
                    warning.classList.add('hidden');
                }

                products[index].discount = value;
                updateTotals();
            });
        });

        document.getElementById('closeAddProductModal').addEventListener('click', () => {
            document.getElementById('addProductModal').classList.add('hidden');
        });

        document.getElementById('saveNewProductBtn').addEventListener('click', () => {
            const name = document.getElementById('newName').value.trim();
            const price = parseInt(document.getElementById('newPrice').value) || 0;
            const discount = parseInt(document.getElementById('newDiscount').value) || 0;
            const qty = parseInt(document.getElementById('newQty').value) || 1;
            const warning = document.getElementById('newDiscountWarning');

            if (!name || price <= 0 || qty <= 0) {
                alert('Mohon isi nama, harga, dan kuantitas dengan benar.');
                return;
            }

            if (discount > price) {
                document.getElementById('newDiscount').value = price;
                warning.classList.remove('hidden');
                return;
            } else {
                warning.classList.add('hidden');
            }

            products.push({ id: Date.now(), name, price, discount, qty });
            document.getElementById('addProductModal').classList.add('hidden');
            renderProducts();
        });

        document.getElementById('addProductModal').addEventListener('click', (e) => {
            if (e.target.id === 'addProductModal') {
                document.getElementById('addProductModal').classList.add('hidden');
            }
        });
    }

    renderProducts();
});
