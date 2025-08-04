import React, { useState, useEffect } from 'react';
import { ShoppingCart, Heart, Share2, Star, Filter, Menu, X, Plus, Minus, Instagram, Facebook, MessageCircle, Mail, MapPin, Phone, Diamond, Leaf } from 'lucide-react';
import { Card, CardContent } from './components/ui/card';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { Input } from './components/ui/input';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Dialog, DialogContent, DialogTrigger } from './components/ui/dialog';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from './components/ui/sheet';
import { Separator } from './components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipcode: ''
  });
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [orderStatus, setOrderStatus] = useState(null);

  // Fetch products and categories on component mount
  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async (category = null) => {
    try {
      const url = category && category !== 'all' 
        ? `${API_URL}/api/products?category=${encodeURIComponent(category)}`
        : `${API_URL}/api/products`;
      const response = await fetch(url);
      const data = await response.json();
      setProducts(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching products:', error);
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_URL}/api/categories`);
      const data = await response.json();
      setCategories(['all', ...data.categories]);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const addToCart = (product, selectedSize = 'M', selectedColor = null) => {
    const color = selectedColor || (product.colors && product.colors[0]) || 'Único';
    const cartItem = {
      product_id: product.id,
      quantity: 1,
      size: selectedSize,
      color: color,
      product: product
    };

    setCart(prevCart => {
      const existingItem = prevCart.find(item => 
        item.product_id === product.id && 
        item.size === selectedSize && 
        item.color === color
      );

      if (existingItem) {
        return prevCart.map(item =>
          item.product_id === product.id && item.size === selectedSize && item.color === color
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prevCart, cartItem];
    });
  };

  const updateCartQuantity = (productId, size, color, newQuantity) => {
    if (newQuantity <= 0) {
      setCart(prevCart => prevCart.filter(item => 
        !(item.product_id === productId && item.size === size && item.color === color)
      ));
      return;
    }

    setCart(prevCart => prevCart.map(item =>
      item.product_id === productId && item.size === size && item.color === color
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      const price = item.product.on_sale ? item.product.sale_price : item.product.price;
      return total + (price * item.quantity);
    }, 0);
  };

  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    fetchProducts(category);
  };

  const handleCheckout = async () => {
    try {
      const order = {
        customer: customerInfo,
        items: cart.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          size: item.size,
          color: item.color
        })),
        total: getCartTotal()
      };

      const response = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(order)
      });

      if (response.ok) {
        const orderData = await response.json();
        setOrderStatus({
          success: true,
          orderId: orderData.id,
          message: 'Pedido realizado com sucesso!'
        });
        setCart([]);
        setIsCheckoutOpen(false);
        setIsCartOpen(false);
      } else {
        throw new Error('Erro ao processar pedido');
      }
    } catch (error) {
      setOrderStatus({
        success: false,
        message: 'Erro ao processar pedido. Tente novamente.'
      });
    }
  };

  const subscribeNewsletter = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/api/newsletter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: newsletterEmail })
      });

      if (response.ok) {
        alert('Inscrição realizada com sucesso!');
        setNewsletterEmail('');
      } else {
        throw new Error('Erro ao se inscrever');
      }
    } catch (error) {
      alert('Erro ao se inscrever. Tente novamente.');
    }
  };

  const shareProduct = async (product, platform) => {
    try {
      const response = await fetch(`${API_URL}/api/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          product_id: product.id, 
          platform: platform 
        })
      });

      const data = await response.json();
      const shareUrl = data.sharing_urls[platform];
      
      if (shareUrl) {
        window.open(shareUrl, '_blank');
      }
    } catch (error) {
      console.error('Error sharing product:', error);
    }
  };

  const ProductCard = ({ product }) => {
    const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'M');
    const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Único');

    return (
      <Card className="group relative overflow-hidden bg-white hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
        <div className="relative overflow-hidden">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setSelectedProduct(product)}
              className="text-xs bg-white/90 hover:bg-white text-black"
            >
              Ver Detalhes
            </Button>
            <Button
              size="sm"
              onClick={() => addToCart(product, selectedSize, selectedColor)}
              className="text-xs bg-amber-600 hover:bg-amber-700 text-white"
            >
              <ShoppingCart className="w-3 h-3 mr-1" />
              Adicionar
            </Button>
          </div>
          {product.on_sale && (
            <Badge className="absolute top-2 left-2 bg-red-500 text-white">
              OFERTA
            </Badge>
          )}
          {product.featured && (
            <Badge className="absolute top-2 right-2 bg-amber-600 text-white">
              <Star className="w-3 h-3 mr-1" />
              Destaque
            </Badge>
          )}
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-lg mb-2 text-gray-900">{product.name}</h3>
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
          
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              {product.on_sale ? (
                <>
                  <span className="text-xl font-bold text-amber-600">
                    R$ {product.sale_price.toFixed(2)}
                  </span>
                  <span className="text-sm text-gray-500 line-through">
                    R$ {product.price.toFixed(2)}
                  </span>
                </>
              ) : (
                <span className="text-xl font-bold text-gray-900">
                  R$ {product.price.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Select value={selectedSize} onValueChange={setSelectedSize}>
                <SelectTrigger className="w-16 h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {product.sizes.map(size => (
                    <SelectItem key={size} value={size}>{size}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {product.colors.length > 1 && (
                <Select value={selectedColor} onValueChange={setSelectedColor}>
                  <SelectTrigger className="w-20 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {product.colors.map(color => (
                      <SelectItem key={color} value={color}>{color}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            
            <div className="flex items-center space-x-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => shareProduct(product, 'whatsapp')}
                className="p-2"
              >
                <MessageCircle className="w-3 h-3" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => addToCart(product, selectedSize, selectedColor)}
                className="p-2 bg-amber-600 border-amber-600 text-white hover:bg-amber-700"
              >
                <ShoppingCart className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400 mx-auto mb-4"></div>
          <p className="text-amber-100">Carregando produtos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-black/80 border-b border-amber-500/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <img
                src="https://customer-assets.emergentagent.com/job_565c5f90-c423-4bf6-bf9c-950cb55a07cb/artifacts/zxhs1f8s_BEM%20ME%20QUER%20-%20JPG.jpg"
                alt="Bem m'i Quer"
                className="h-12 w-12 object-contain"
              />
              <div>
                <h1 className="text-xl font-bold text-amber-400">Bem m'i Quer</h1>
                <p className="text-xs text-amber-200">moda feminina</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#home" className="text-amber-100 hover:text-amber-400 transition-colors">Início</a>
              <a href="#products" className="text-amber-100 hover:text-amber-400 transition-colors">Produtos</a>
              <a href="#about" className="text-amber-100 hover:text-amber-400 transition-colors">Sobre</a>
              <a href="#contact" className="text-amber-100 hover:text-amber-400 transition-colors">Contato</a>
            </nav>

            {/* Cart and Mobile Menu */}
            <div className="flex items-center space-x-4">
              <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="relative border-amber-500 text-amber-400 hover:bg-amber-500 hover:text-black">
                    <ShoppingCart className="w-4 h-4" />
                    {getCartItemCount() > 0 && (
                      <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-1.5 py-0.5">
                        {getCartItemCount()}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent className="w-[400px] bg-gray-900 text-white border-l border-amber-500/20">
                  <SheetHeader>
                    <SheetTitle className="text-amber-400">Carrinho de Compras</SheetTitle>
                  </SheetHeader>
                  
                  <div className="mt-6 space-y-4">
                    {cart.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">Carrinho vazio</p>
                    ) : (
                      <>
                        {cart.map((item, index) => (
                          <div key={`${item.product_id}-${item.size}-${item.color}-${index}`} className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
                            <img src={item.product.images[0]} alt={item.product.name} className="w-16 h-16 object-cover rounded" />
                            <div className="flex-1">
                              <h4 className="font-semibold text-sm">{item.product.name}</h4>
                              <p className="text-xs text-gray-400">{item.size} - {item.color}</p>
                              <p className="text-amber-400 font-bold">
                                R$ {((item.product.on_sale ? item.product.sale_price : item.product.price) * item.quantity).toFixed(2)}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateCartQuantity(item.product_id, item.size, item.color, item.quantity - 1)}
                                className="w-8 h-8 p-0 border-amber-500 text-amber-400"
                              >
                                <Minus className="w-3 h-3" />
                              </Button>
                              <span className="text-sm font-semibold w-8 text-center">{item.quantity}</span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateCartQuantity(item.product_id, item.size, item.color, item.quantity + 1)}
                                className="w-8 h-8 p-0 border-amber-500 text-amber-400"
                              >
                                <Plus className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                        
                        <Separator className="my-4 bg-amber-500/20" />
                        
                        <div className="text-right">
                          <p className="text-lg font-bold text-amber-400">
                            Total: R$ {getCartTotal().toFixed(2)}
                          </p>
                        </div>
                        
                        <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
                          <DialogTrigger asChild>
                            <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white">
                              Finalizar Compra
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-gray-900 text-white border border-amber-500/20 max-w-md">
                            <h2 className="text-xl font-bold mb-4 text-amber-400">Dados para Entrega</h2>
                            <div className="space-y-3">
                              <Input
                                placeholder="Nome completo"
                                value={customerInfo.name}
                                onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                                className="bg-gray-800 border-gray-700 text-white"
                              />
                              <Input
                                type="email"
                                placeholder="E-mail"
                                value={customerInfo.email}
                                onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                                className="bg-gray-800 border-gray-700 text-white"
                              />
                              <Input
                                placeholder="Telefone"
                                value={customerInfo.phone}
                                onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                                className="bg-gray-800 border-gray-700 text-white"
                              />
                              <Textarea
                                placeholder="Endereço completo"
                                value={customerInfo.address}
                                onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})}
                                className="bg-gray-800 border-gray-700 text-white"
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <Input
                                  placeholder="Cidade"
                                  value={customerInfo.city}
                                  onChange={(e) => setCustomerInfo({...customerInfo, city: e.target.value})}
                                  className="bg-gray-800 border-gray-700 text-white"
                                />
                                <Input
                                  placeholder="CEP"
                                  value={customerInfo.zipcode}
                                  onChange={(e) => setCustomerInfo({...customerInfo, zipcode: e.target.value})}
                                  className="bg-gray-800 border-gray-700 text-white"
                                />
                              </div>
                              <Button 
                                onClick={handleCheckout} 
                                className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                                disabled={!customerInfo.name || !customerInfo.email || !customerInfo.phone || !customerInfo.address}
                              >
                                Confirmar Pedido - R$ {getCartTotal().toFixed(2)}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </>
                    )}
                  </div>
                </SheetContent>
              </Sheet>

              {/* Mobile Menu */}
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="md:hidden border-amber-500 text-amber-400">
                    <Menu className="w-4 h-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent className="bg-gray-900 text-white border-l border-amber-500/20">
                  <nav className="flex flex-col space-y-4 mt-6">
                    <a href="#home" className="text-amber-100 hover:text-amber-400 transition-colors">Início</a>
                    <a href="#products" className="text-amber-100 hover:text-amber-400 transition-colors">Produtos</a>
                    <a href="#about" className="text-amber-100 hover:text-amber-400 transition-colors">Sobre</a>
                    <a href="#contact" className="text-amber-100 hover:text-amber-400 transition-colors">Contato</a>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Order Status Modal */}
      {orderStatus && (
        <Dialog open={!!orderStatus} onOpenChange={() => setOrderStatus(null)}>
          <DialogContent className="bg-gray-900 text-white border border-amber-500/20">
            <div className="text-center">
              <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                orderStatus.success ? 'bg-green-500' : 'bg-red-500'
              }`}>
                {orderStatus.success ? '✓' : '✗'}
              </div>
              <h2 className="text-xl font-bold mb-2 text-amber-400">
                {orderStatus.success ? 'Pedido Confirmado!' : 'Erro no Pedido'}
              </h2>
              <p className="mb-4">{orderStatus.message}</p>
              {orderStatus.success && (
                <p className="text-sm text-gray-400">
                  Número do pedido: {orderStatus.orderId}
                </p>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Hero Section */}
      <section id="home" className="relative py-20">
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold mb-6">
                <span className="text-white">Moda</span>
                <br />
                <span className="text-amber-400">Feminina</span>
                <br />
                <span className="text-white">Elegante</span>
              </h1>
              <p className="text-xl text-gray-300 mb-8">
                Descubra peças únicas que realçam sua beleza natural. 
                Qualidade premium, estilo atemporal.
              </p>
              <div className="flex space-x-4">
                <Button 
                  size="lg" 
                  className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-4 rounded-full font-semibold"
                  onClick={() => document.getElementById('products').scrollIntoView({ behavior: 'smooth' })}
                >
                  Ver Coleção
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  className="border-amber-500 text-amber-400 hover:bg-amber-500 hover:text-black px-8 py-4 rounded-full font-semibold"
                >
                  Sobre Nós
                </Button>
              </div>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1549439602-43ebca2327af?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwzfHxsdXh1cnklMjBjbG90aGluZ3xlbnwwfHx8fDE3NTQyNzc1NzF8MA&ixlib=rb-4.1.0&q=85"
                alt="Moda Feminina Elegante"
                className="rounded-2xl shadow-2xl"
              />
              <div className="absolute -bottom-4 -right-4 bg-amber-600 text-black p-4 rounded-xl">
                <p className="font-bold text-sm">Qualidade Premium</p>
                <p className="text-xs">Desde 2024</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-16 bg-gray-900/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-amber-400">Nossa Coleção</h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Peças cuidadosamente selecionadas para mulheres que valorizam elegância e qualidade
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex bg-gray-800 rounded-full p-1">
              {categories.map(category => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handleCategoryChange(category)}
                  className={`rounded-full px-6 ${
                    selectedCategory === category 
                      ? 'bg-amber-600 text-white hover:bg-amber-700' 
                      : 'text-amber-100 hover:text-amber-400 hover:bg-gray-700'
                  }`}
                >
                  {category === 'all' ? 'Todos' : category}
                </Button>
              ))}
            </div>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
          <DialogContent className="bg-gray-900 text-white border border-amber-500/20 max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <img
                  src={selectedProduct.images[0]}
                  alt={selectedProduct.name}
                  className="w-full h-96 object-cover rounded-lg"
                />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-4 text-amber-400">{selectedProduct.name}</h2>
                <p className="text-gray-300 mb-4">{selectedProduct.description}</p>
                
                <div className="flex items-center space-x-4 mb-6">
                  {selectedProduct.on_sale ? (
                    <>
                      <span className="text-3xl font-bold text-amber-400">
                        R$ {selectedProduct.sale_price.toFixed(2)}
                      </span>
                      <span className="text-lg text-gray-500 line-through">
                        R$ {selectedProduct.price.toFixed(2)}
                      </span>
                      <Badge className="bg-red-500">OFERTA</Badge>
                    </>
                  ) : (
                    <span className="text-3xl font-bold text-amber-400">
                      R$ {selectedProduct.price.toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-300">Tamanho:</label>
                    <div className="flex space-x-2">
                      {selectedProduct.sizes.map(size => (
                        <Button key={size} variant="outline" size="sm" className="border-amber-500 text-amber-400">
                          {size}
                        </Button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-gray-300">Cores disponíveis:</label>
                    <div className="flex space-x-2">
                      {selectedProduct.colors.map(color => (
                        <Badge key={color} variant="outline" className="border-amber-500 text-amber-400">
                          {color}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex space-x-4">
                  <Button 
                    onClick={() => addToCart(selectedProduct)} 
                    className="flex-1 bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Adicionar ao Carrinho
                  </Button>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => shareProduct(selectedProduct, 'whatsapp')}
                      className="border-green-500 text-green-400 hover:bg-green-500 hover:text-white"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => shareProduct(selectedProduct, 'facebook')}
                      className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white"
                    >
                      <Facebook className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* About Section */}
      <section id="about" className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6 text-amber-400">Sobre a Bem m'i Quer</h2>
              <p className="text-lg text-gray-300 mb-6">
                Nascemos da paixão pela moda feminina elegante e atemporal. 
                Cada peça é cuidadosamente selecionada para realçar a beleza 
                única de cada mulher.
              </p>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Diamond className="w-6 h-6 text-amber-400" />
                  <span className="text-gray-300">Qualidade Premium</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Leaf className="w-6 h-6 text-amber-400" />
                  <span className="text-gray-300">Moda Sustentável</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Heart className="w-6 h-6 text-amber-400" />
                  <span className="text-gray-300">Feito com Amor</span>
                </div>
              </div>
            </div>
            <div>
              <img
                src="https://images.pexels.com/photos/2749495/pexels-photo-2749495.jpeg"
                alt="Sobre nós"
                className="rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-amber-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4 text-black">Fique por Dentro das Novidades</h2>
          <p className="text-lg text-black/80 mb-8 max-w-2xl mx-auto">
            Receba em primeira mão nossas novas coleções, ofertas exclusivas e dicas de moda
          </p>
          <form onSubmit={subscribeNewsletter} className="max-w-md mx-auto flex space-x-2">
            <Input
              type="email"
              placeholder="Seu melhor e-mail"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="flex-1 bg-white border-none text-gray-900"
              required
            />
            <Button type="submit" className="bg-black text-amber-400 hover:bg-gray-900">
              <Mail className="w-4 h-4 mr-2" />
              Inscrever-se
            </Button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-black py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            {/* Logo and Description */}
            <div className="col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <img
                  src="https://customer-assets.emergentagent.com/job_565c5f90-c423-4bf6-bf9c-950cb55a07cb/artifacts/zxhs1f8s_BEM%20ME%20QUER%20-%20JPG.jpg"
                  alt="Bem m'i Quer"
                  className="h-12 w-12 object-contain"
                />
                <div>
                  <h3 className="text-xl font-bold text-amber-400">Bem m'i Quer</h3>
                  <p className="text-xs text-amber-200">moda feminina</p>
                </div>
              </div>
              <p className="text-gray-400 mb-4">
                Moda feminina elegante e atemporal. Peças únicas para mulheres que valorizam qualidade e estilo.
              </p>
              <div className="flex space-x-4">
                <Button variant="outline" size="sm" className="border-amber-500 text-amber-400 hover:bg-amber-500 hover:text-black">
                  <Instagram className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" className="border-amber-500 text-amber-400 hover:bg-amber-500 hover:text-black">
                  <Facebook className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" className="border-amber-500 text-amber-400 hover:bg-amber-500 hover:text-black">
                  <MessageCircle className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-semibold text-amber-400 mb-4">Links Rápidos</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#home" className="hover:text-amber-400 transition-colors">Início</a></li>
                <li><a href="#products" className="hover:text-amber-400 transition-colors">Produtos</a></li>
                <li><a href="#about" className="hover:text-amber-400 transition-colors">Sobre</a></li>
                <li><a href="#contact" className="hover:text-amber-400 transition-colors">Contato</a></li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h4 className="text-lg font-semibold text-amber-400 mb-4">Contato</h4>
              <div className="space-y-3 text-gray-400">
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-amber-400" />
                  <span>(11) 99999-9999</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-amber-400" />
                  <span>contato@bemmiquer.com</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-amber-400" />
                  <span>São Paulo, SP</span>
                </div>
              </div>
            </div>
          </div>

          <Separator className="my-8 bg-amber-500/20" />

          <div className="text-center text-gray-400">
            <p>&copy; 2024 Bem m'i Quer. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;