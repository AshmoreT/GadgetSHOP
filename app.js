//variables
const cartBtn = document.querySelector('.cart-btn');
const closeCartBtn = document.querySelector('.close-cart');
const clearCartBtn = document.querySelector('.clear-cart');
const cartDOM = document.querySelector('.cart');
const cartOverlay = document.querySelector('.cart-overlay');
const cartItems = document.querySelector('.cart-items');
const cartTotal = document.querySelector('.cart-total');
const cartContent = document.querySelector('.cart-content');
const gadgetDOM = document.querySelector('.gadgets-center');

let cart = [];
let buttonsDOM = [];  

// getting gadgets
class Gadgets {
    async getGadgets() {
        try {
            let result = await fetch('gadgets.json');
            let data = await result.json();
            let gadgets = data.items;
            let newgadets = gadgets.map(item => {
                const { title, price } = item?.fields;
                const { id } = item?.sys;
                const image = item?.fields?.image?.fields?.file?.url;
                return { title, price, id, image };
            });
            return newgadets;
        } catch (error) {
            console.log(error);
        }
    }
}

// display products
class UI {
    displayGadgets(gadgets) {
        let result = "";
        gadgets?.forEach(gadget => {
            result += ` 
                 <article class="gadget">
                    <div class="img-container">
                        <img 
                            src="${gadget.image}"
                            alt="gadget" 
                            class="gadget-img"
                        />
                        <button class="bag-btn" data-id="${gadget.id}">
                            <i class="fas fa-shopping-cart"></i>
                            Add to Cart
                        </button>
                    </div>
                    <h3>${gadget.title}</h3>
                    <h4>$${gadget.price.toFixed(2)}</h4>
                 </article>
            `;
        });
        gadgetDOM.innerHTML = result;
    }

    getBagButtons() {
        const buttons = [...document.querySelectorAll(".bag-btn")];
        buttonsDOM = buttons;
        buttons.forEach(button => {
            let id = button.dataset.id;
            let inCart = cart.find(item => item.id === id);
            if (inCart) {
                button.innerText = "In Cart";
                button.disabled = true;
            }
            button.addEventListener('click', event => {
                event.target.innerText = "In Cart";
                event.target.disabled = true;

                // get product from products
                let cartItem = { ...Storage.getGadget(id), amount: 1 };

                // add product to cart
                cart = [...cart, cartItem];

                // save cart
                Storage.saveCart(cart);

                // set cart values
                this.setCartValues(cart);

                // display cart item
                this.addCartItem(cartItem);

                // show the cart
                this.showCart();
            }); 
        });
    }

    setCartValues(cart) {
        let tempTotal = 0;
        let itemsTotal = 0;
        cart.map(item => {
            tempTotal += item.price * item.amount;
            itemsTotal += item.amount;
        });
        cartTotal.innerText = tempTotal.toFixed(2);
        cartItems.innerText = itemsTotal;
    }

    addCartItem(item) {
        const div = document.createElement('div');
        div.classList.add('cart-item');
        div.innerHTML = `
            <img src="${item.image}" alt="product" />
            <div>
                <h4>${item.title}</h4>
                <h5>$${item.price}</h5>
                <span class="remove-item" data-id=${item.id}>remove</span>
            </div>
            <div>
                <i class="fas fa-chevron-up" data-id=${item.id}></i>
                <p class="item-amount">${item.amount}</p>
                <i class="fas fa-chevron-down" data-id=${item.id}></i>
            </div>
        `;
        cartContent.appendChild(div);
    }

    showCart() {
        cartOverlay.classList.add('transparentBcg');
        cartDOM.classList.add('showCart');
    }
    hideCart(){ 
        cartOverlay.classList.remove('transparentBcg');
        cartDOM.classList.remove('showCart');
    }

    setupAPP(){
        cart = Storage.getCart();
        this.setCartValues(cart);
        this.populateCart(cart);

        // fixed binding with arrow functions
        cartBtn.addEventListener('click', () => this.showCart());
        closeCartBtn.addEventListener('click', () => this.hideCart());
    }

    populateCart(cart){
        cart.forEach(item => this.addCartItem(item));
    }

    // -------------------------
    cartLogic() {
        // clear cart
        clearCartBtn.addEventListener("click", () => {
            this.clearCart();
        });

        // cart functionality (event delegation)
        cartContent.addEventListener("click", event => {
            if (event.target.classList.contains("remove-item")) {
                let removeItem = event.target;
                let id = removeItem.dataset.id;
                cartContent.removeChild(removeItem.parentElement.parentElement);
                this.removeItem(id);
            } else if (event.target.classList.contains("fa-chevron-up")) {
                let addAmount = event.target;
                let id = addAmount.dataset.id;
                let tempItem = cart.find(item => item.id === id);
                tempItem.amount = tempItem.amount + 1;
                Storage.saveCart(cart);
                this.setCartValues(cart);
                addAmount.nextElementSibling.innerText = tempItem.amount;
            } else if (event.target.classList.contains("fa-chevron-down")) {
                let lowerAmount = event.target;
                let id = lowerAmount.dataset.id;
                let tempItem = cart.find(item => item.id === id);
                tempItem.amount = tempItem.amount - 1;
                if (tempItem.amount > 0) {
                    Storage.saveCart(cart);
                    this.setCartValues(cart);
                    lowerAmount.previousElementSibling.innerText = tempItem.amount;
                } else {
                    cartContent.removeChild(lowerAmount.parentElement.parentElement);
                    this.removeItem(id);
                }
            }
        });
    }

    clearCart() {
        let cartItems = cart.map(item => item.id);
        cartItems.forEach(id => this.removeItem(id));
        while (cartContent.children.length > 0) {
            cartContent.removeChild(cartContent.children[0]);
        }
        this.hideCart();
    }

    removeItem(id) {
        cart = cart.filter(item => item.id !== id);
        this.setCartValues(cart);
        Storage.saveCart(cart);
        let button = this.getSingleButton(id);
        if (button) {
            button.disabled = false;
            button.innerHTML = `<i class="fas fa-shopping-cart"></i>Add to Cart`;
        }
    }

    getSingleButton(id) {
        return buttonsDOM.find(button => button.dataset.id === id);
    }
}

// local storage
class Storage {
    static saveGadgets(gadgets) {
        localStorage.setItem("gadgets", JSON.stringify(gadgets));
    }

    static getGadgets() {
        return localStorage.getItem("gadgets")
            ? JSON.parse(localStorage.getItem("gadgets"))
            : [];  
    }

    static getGadget(id) {
        let gadgets = Storage.getGadgets();
        return gadgets.find(gadget => gadget.id === id);
    }

    static saveCart(cart) {
        localStorage.setItem("cart", JSON.stringify(cart));
    }

    static getCart() {
        return localStorage.getItem("cart")
            ? JSON.parse(localStorage.getItem("cart"))
            : [];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const ui = new UI();
    const gadgetsClass = new Gadgets();

    // setup app
    ui.setupAPP();

    // get all gadgets
    let gadgets = Storage.getGadgets();
    if (gadgets.length > 0) {
        ui.displayGadgets(gadgets);
        ui.getBagButtons();
        ui.cartLogic();
    } else {
        gadgetsClass.getGadgets().then(gadgets => {
            ui.displayGadgets(gadgets);
            Storage.saveGadgets(gadgets);
        }).then(() => {
            ui.getBagButtons();
            ui.cartLogic();
        });
    }
});
