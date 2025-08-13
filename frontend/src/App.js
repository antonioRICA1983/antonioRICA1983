import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Switch } from './components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Label } from './components/ui/label';
import { toast } from 'sonner';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Settings, 
  Plus, 
  Edit, 
  Trash2, 
  Upload, 
  Camera,
  LogIn,
  LogOut,
  Heart,
  Star,
  ShoppingBag,
  Sparkles,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Share2,
  ExternalLink,
  SkipForward,
  SkipBack,
  Music
} from 'lucide-react';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

// Componente da página pública
function PublicPage() {
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true); // Start muted
  const [volume, setVolume] = useState(0.5);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    fetchProducts();
    fetchSettings();
  }, []);

  useEffect(() => {
    if (settings.music_enabled && settings.music_playlist && settings.music_playlist.length > 0) {
      // Auto-start music after user interaction
      const startMusic = () => {
        playBackgroundMusic();
        document.removeEventListener('click', startMusic);
        document.removeEventListener('touchstart', startMusic);
      };
      
      document.addEventListener('click', startMusic);
      document.addEventListener('touchstart', startMusic);
      
      return () => {
        document.removeEventListener('click', startMusic);
        document.removeEventListener('touchstart', startMusic);
      };
    }
  }, [settings]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/products`);
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/settings`);
      setSettings(response.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const playBackgroundMusic = () => {
    if (audioRef.current && settings.music_playlist && settings.music_playlist.length > 0) {
      const musicUrl = `${BACKEND_URL}${settings.music_playlist[currentTrack]}`;
      audioRef.current.src = musicUrl;
      audioRef.current.volume = volume;
      audioRef.current.play().catch(e => {
        console.log('Auto-play prevented by browser policy');
      });
      setIsPlaying(true);
    }
  };

  const toggleMusic = () => {
    if (audioRef.current && settings.music_playlist && settings.music_playlist.length > 0) {
      if (!hasUserInteracted) {
        // First interaction - start playing
        const musicUrl = `${BACKEND_URL}${settings.music_playlist[currentTrack]}`;
        audioRef.current.src = musicUrl;
        audioRef.current.volume = volume;
        audioRef.current.play().catch(e => {
          console.log('Play prevented by browser policy');
        });
        setIsPlaying(true);
        setIsMuted(false);
        setHasUserInteracted(true);
      } else {
        // Toggle play/pause
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
          setIsMuted(true);
        } else {
          audioRef.current.play().catch(e => {
            console.log('Play prevented by browser policy');
          });
          setIsPlaying(true);
          setIsMuted(false);
        }
      }
    }
  };

  const nextTrack = () => {
    if (settings.music_playlist && settings.music_playlist.length > 0) {
      const nextIndex = (currentTrack + 1) % settings.music_playlist.length;
      setCurrentTrack(nextIndex);
      if (audioRef.current) {
        const musicUrl = `${BACKEND_URL}${settings.music_playlist[nextIndex]}`;
        audioRef.current.src = musicUrl;
        if (isPlaying) {
          audioRef.current.play();
        }
      }
    }
  };

  const prevTrack = () => {
    if (settings.music_playlist && settings.music_playlist.length > 0) {
      const prevIndex = currentTrack === 0 ? settings.music_playlist.length - 1 : currentTrack - 1;
      setCurrentTrack(prevIndex);
      if (audioRef.current) {
        const musicUrl = `${BACKEND_URL}${settings.music_playlist[prevIndex]}`;
        audioRef.current.src = musicUrl;
        if (isPlaying) {
          audioRef.current.play();
        }
      }
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (newVolume) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const featuredProducts = products.filter(p => p.featured);
  const categoryProducts = {
    roupas: products.filter(p => p.category === 'roupas'),
    acessorios: products.filter(p => p.category === 'acessorios'),
    conjuntos: products.filter(p => p.category === 'conjuntos')
  };

  // Links das redes sociais (configuráveis via admin)
  const socialLinks = {
    instagram: settings.instagram_url || 'https://instagram.com/bemmequer',
    facebook: settings.facebook_url || 'https://facebook.com/bemmequer',
    twitter: settings.twitter_url || 'https://twitter.com/bemmequer',
    youtube: settings.youtube_url || 'https://youtube.com/bemmequer'
  };

  return (
    <div className="app">
      {/* Background Music */}
      <audio
        ref={audioRef}
        loop
        onEnded={nextTrack}
      />

      {/* Simple Music Control */}
      {settings.music_enabled && settings.music_playlist && settings.music_playlist.length > 0 && (
        <div className="simple-music-control">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleMusic}
            className="simple-music-btn"
            title={isPlaying ? "Pausar música" : "Tocar música"}
          >
            {isPlaying ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </Button>
        </div>
      )}

      {/* Social Media Links */}
      <div className="social-links">
        <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="social-link">
          <Instagram size={20} />
        </a>
        <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="social-link">
          <Facebook size={20} />
        </a>
        <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="social-link">
          <Twitter size={20} />
        </a>
        <a href={socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="social-link">
          <Youtube size={20} />
        </a>
      </div>

      {/* Header */}
      <header className="header">
        <div className="container">
          <div className="logo-container-centered">
            <img 
              src="https://customer-assets.emergentagent.com/job_9796e6db-ceba-4f20-b2d2-7dd4df07a4cd/artifacts/l87z330t_BEM%20ME%20QUER%20-%20PNG.png" 
              alt="Bem m'Quer Moda Feminina" 
              className="logo-centered"
            />
          </div>
          <div className="welcome-text">
            <h1>{settings.welcome_text || "Bem-vindas à Bem m'Quer Moda Feminina"}</h1>
            <p>Elegância e sofisticação em cada peça</p>
          </div>
        </div>
      </header>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="featured-section">
          <div className="container">
            <h2 className="section-title">
              <Star className="title-icon" />
              Produtos em Destaque
            </h2>
            <div className="products-grid featured-grid">
              {featuredProducts.map(product => (
                <Card key={product.id} className="product-card featured-card">
                  <div className="product-media">
                    {product.images.length > 0 && (
                      <img 
                        src={`${BACKEND_URL}${product.images[0]}`} 
                        alt={product.name}
                        className="product-image"
                      />
                    )}
                    {product.videos.length > 0 && (
                      <video 
                        src={`${BACKEND_URL}${product.videos[0]}`}
                        className="product-video"
                        controls
                        muted
                        loop
                      />
                    )}
                    <div className="featured-badge">
                      <Sparkles size={14} />
                      Destaque
                    </div>
                  </div>
                  <CardContent className="product-content">
                    <h3 className="product-name">{product.name}</h3>
                    <p className="product-description">{product.description}</p>
                    {product.price && (
                      <div className="product-price">R$ {product.price.toFixed(2)}</div>
                    )}
                    <Badge variant="secondary" className="category-badge">
                      {product.category}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Catalog */}
      <main className="main-content">
        <div className="container">
          <h2 className="section-title-more-spaced">
            <ShoppingBag className="title-icon" />
            {settings.catalog_title || "Nosso Catálogo"}
          </h2>

          <Tabs defaultValue="roupas" className="catalog-tabs">
            <TabsList className="categories-tabs">
              <TabsTrigger value="roupas" className="category-tab">
                Roupas
                {settings.show_product_count && categoryProducts.roupas.length > 0 && (
                  <Badge variant="secondary" className="count-badge">
                    {categoryProducts.roupas.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="acessorios" className="category-tab">
                Acessórios
                {settings.show_product_count && categoryProducts.acessorios.length > 0 && (
                  <Badge variant="secondary" className="count-badge">
                    {categoryProducts.acessorios.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="conjuntos" className="category-tab">
                Conjuntos
                {settings.show_product_count && categoryProducts.conjuntos.length > 0 && (
                  <Badge variant="secondary" className="count-badge">
                    {categoryProducts.conjuntos.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            {Object.entries(categoryProducts).map(([category, categoryItems]) => (
              <TabsContent key={category} value={category} className="category-content">
                {categoryItems.length > 0 ? (
                  <div className="products-grid">
                    {categoryItems.map(product => (
                      <Card key={product.id} className="product-card">
                        <div className="product-media">
                          {product.images.length > 0 && (
                            <img 
                              src={`${BACKEND_URL}${product.images[0]}`} 
                              alt={product.name}
                              className="product-image"
                            />
                          )}
                          {product.videos.length > 0 && (
                            <video 
                              src={`${BACKEND_URL}${product.videos[0]}`}
                              className="product-video"
                              controls
                              muted
                              loop
                            />
                          )}
                        </div>
                        <CardContent className="product-content">
                          <h3 className="product-name">{product.name}</h3>
                          <p className="product-description">{product.description}</p>
                          {product.price && (
                            <div className="product-price">R$ {product.price.toFixed(2)}</div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="empty-category">
                    <Heart size={48} className="empty-icon" />
                    <h3>Nenhum produto nesta categoria ainda</h3>
                    <p>Em breve teremos lindas peças para você!</p>
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-logo">
              <img 
                src="https://customer-assets.emergentagent.com/job_9796e6db-ceba-4f20-b2d2-7dd4df07a4cd/artifacts/l87z330t_BEM%20ME%20QUER%20-%20PNG.png" 
                alt="Bem m'Quer" 
                className="footer-logo-img"
              />
              {(settings.store_address || settings.store_phone) && (
                <div className="store-contact">
                  {settings.store_address && (
                    <p className="store-address">{settings.store_address}</p>
                  )}
                  {settings.store_phone && (
                    <p className="store-phone">{settings.store_phone}</p>
                  )}
                </div>
              )}
            </div>
            <div className="footer-info">
              <p>© 2024 Bem m'Quer Moda Feminina</p>
              <p>Elegância e sofisticação em cada peça</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Componente da página administrativa
function AdminPage() {
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showSocialPostForm, setShowSocialPostForm] = useState(false);
  const [showMusicUpload, setShowMusicUpload] = useState(false);
  const [uploadingMusic, setUploadingMusic] = useState(false);

  // Product form state
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    category: 'roupas',
    price: '',
    featured: false,
    images: [],
    videos: []
  });

  // Social media form state
  const [socialForm, setSocialForm] = useState({
    platform: 'instagram',
    message: '',
    image: null,
    video: null,
    product_id: ''
  });

  // Social media settings
  const [socialSettings, setSocialSettings] = useState({
    instagram_url: '',
    facebook_url: '',
    twitter_url: '',
    youtube_url: ''
  });

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      setIsAdmin(true);
      fetchProducts();
      fetchSettings();
    }
  }, []);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await axios.get(`${BACKEND_URL}/api/admin/products`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/settings`);
      setSettings(response.data);
      setSocialSettings({
        instagram_url: response.data.instagram_url || '',
        facebook_url: response.data.facebook_url || '',
        twitter_url: response.data.twitter_url || '',
        youtube_url: response.data.youtube_url || ''
      });
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleAdminLogin = async () => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/admin/login`, {
        password: adminPassword
      });
      
      if (response.data.success) {
        setIsAdmin(true);
        localStorage.setItem('admin_token', response.data.token);
        toast.success('Login realizado com sucesso!');
        fetchProducts();
        fetchSettings();
      }
    } catch (error) {
      toast.error('Senha incorreta!');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    localStorage.removeItem('admin_token');
    toast.success('Logout realizado com sucesso!');
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('name', productForm.name);
    formData.append('description', productForm.description);
    formData.append('category', productForm.category);
    formData.append('price', productForm.price);
    formData.append('featured', productForm.featured);
    
    // Add images
    productForm.images.forEach(image => {
      formData.append('images', image);
    });
    
    // Add videos
    productForm.videos.forEach(video => {
      formData.append('videos', video);
    });

    try {
      const token = localStorage.getItem('admin_token');
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      };

      if (editingProduct) {
        await axios.put(`${BACKEND_URL}/api/admin/products/${editingProduct.id}`, formData, config);
        toast.success('Produto atualizado com sucesso!');
      } else {
        await axios.post(`${BACKEND_URL}/api/admin/products`, formData, config);
        toast.success('Produto criado com sucesso!');
      }

      setShowProductForm(false);
      setEditingProduct(null);
      setProductForm({
        name: '',
        description: '',
        category: 'roupas',
        price: '',
        featured: false,
        images: [],
        videos: []
      });
      fetchProducts();
    } catch (error) {
      toast.error('Erro ao salvar produto!');
      console.error('Error saving product:', error);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      try {
        const token = localStorage.getItem('admin_token');
        await axios.delete(`${BACKEND_URL}/api/admin/products/${productId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        toast.success('Produto excluído com sucesso!');
        fetchProducts();
      } catch (error) {
        toast.error('Erro ao excluir produto!');
      }
    }
  };

  const handleSocialPost = async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('platform', socialForm.platform);
    formData.append('message', socialForm.message);
    formData.append('product_id', socialForm.product_id);
    
    if (socialForm.image) formData.append('image', socialForm.image);
    if (socialForm.video) formData.append('video', socialForm.video);

    try {
      const token = localStorage.getItem('admin_token');
      await axios.post(`${BACKEND_URL}/api/admin/social-post`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      toast.success('Post criado com sucesso! Abra o aplicativo da rede social para publicar.');
      setShowSocialPostForm(false);
      setSocialForm({
        platform: 'instagram',
        message: '',
        image: null,
        video: null,
        product_id: ''
      });
    } catch (error) {
      toast.error('Erro ao criar post!');
    }
  };

  const handleSocialSettingsUpdate = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      await axios.put(`${BACKEND_URL}/api/admin/settings`, {
        ...settings,
        ...socialSettings
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      toast.success('Links das redes sociais atualizados!');
    } catch (error) {
      toast.error('Erro ao atualizar configurações!');
    }
  };

  const handleMusicUpload = async (file) => {
    if (!file) return;
    
    setUploadingMusic(true);
    const formData = new FormData();
    formData.append('music_file', file);

    try {
      const token = localStorage.getItem('admin_token');
      await axios.post(`${BACKEND_URL}/api/admin/upload/music`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      toast.success('Música adicionada com sucesso!');
      fetchSettings();
    } catch (error) {
      toast.error('Erro ao fazer upload da música!');
    } finally {
      setUploadingMusic(false);
    }
  };

  const handleRemoveMusic = async (musicUrl) => {
    try {
      const token = localStorage.getItem('admin_token');
      const updatedPlaylist = settings.music_playlist.filter(url => url !== musicUrl);
      
      await axios.put(`${BACKEND_URL}/api/admin/settings`, {
        ...settings,
        music_playlist: updatedPlaylist
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      toast.success('Música removida!');
      fetchSettings();
    } catch (error) {
      toast.error('Erro ao remover música!');
    }
  };

  const handleToggleMusic = async (enabled) => {
    try {
      const token = localStorage.getItem('admin_token');
      await axios.put(`${BACKEND_URL}/api/admin/settings`, {
        ...settings,
        music_enabled: enabled
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      toast.success(enabled ? 'Música ativada!' : 'Música desativada!');
      fetchSettings();
    } catch (error) {
      toast.error('Erro ao alterar configuração de música!');
    }
  };

  const openCameraForMedia = (type) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = type === 'image' ? 'image/*' : 'video/*';
    input.capture = 'environment';
    input.onchange = (e) => {
      const files = Array.from(e.target.files);
      if (type === 'image') {
        setProductForm(prev => ({...prev, images: [...prev.images, ...files]}));
      } else {
        setProductForm(prev => ({...prev, videos: [...prev.videos, ...files]}));
      }
    };
    input.click();
  };

  if (!isAdmin) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-container">
          <Card className="admin-login-card">
            <CardHeader>
              <CardTitle className="admin-login-title">
                <Settings size={24} />
                Área Administrativa
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="admin-login-form">
                <Input
                  type="password"
                  placeholder="Senha do administrador"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
                />
                <Button onClick={handleAdminLogin} className="login-btn">
                  <LogIn size={16} />
                  Entrar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div className="container">
          <h1 className="admin-title">
            <Settings size={24} />
            Painel Administrativo - Bem m'Quer
          </h1>
          <div className="admin-actions">
            <Button
              onClick={() => setShowSocialPostForm(true)}
              className="social-post-btn"
            >
              <Share2 size={16} />
              Postar em Redes Sociais
            </Button>
            <Button
              onClick={() => {
                setShowProductForm(true);
                setEditingProduct(null);
              }}
              className="add-product-btn"
            >
              <Plus size={16} />
              Novo Produto
            </Button>
            <Button variant="ghost" onClick={handleAdminLogout} className="logout-btn">
              <LogOut size={16} />
              Sair
            </Button>
          </div>
        </div>
      </div>

      <div className="admin-content">
        <div className="container">
          <Tabs defaultValue="products" className="admin-tabs">
            <TabsList className="admin-tab-list">
              <TabsTrigger value="products">Produtos ({products.length})</TabsTrigger>
              <TabsTrigger value="music">Música</TabsTrigger>
              <TabsTrigger value="social">Redes Sociais</TabsTrigger>
              <TabsTrigger value="settings">Configurações</TabsTrigger>
              <TabsTrigger value="system">Sistema</TabsTrigger>
            </TabsList>

            <TabsContent value="products" className="admin-tab-content">
              <div className="products-admin-grid">
                {products.map(product => (
                  <Card key={product.id} className="admin-product-card">
                    <div className="product-media">
                      {product.images.length > 0 && (
                        <img 
                          src={`${BACKEND_URL}${product.images[0]}`} 
                          alt={product.name}
                          className="product-image"
                        />
                      )}
                      {product.videos.length > 0 && (
                        <video 
                          src={`${BACKEND_URL}${product.videos[0]}`}
                          className="product-video"
                          controls
                          muted
                        />
                      )}
                      {product.featured && (
                        <div className="featured-badge">
                          <Star size={14} />
                          Destaque
                        </div>
                      )}
                    </div>
                    <CardContent className="admin-product-content">
                      <h3 className="product-name">{product.name}</h3>
                      <p className="product-description">{product.description}</p>
                      {product.price && (
                        <div className="product-price">R$ {product.price.toFixed(2)}</div>
                      )}
                      <Badge variant="secondary" className="category-badge">
                        {product.category}
                      </Badge>
                      <div className="admin-product-actions">
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => {
                            setEditingProduct(product);
                            setProductForm({
                              name: product.name,
                              description: product.description,
                              category: product.category,
                              price: product.price?.toString() || '',
                              featured: product.featured,
                              images: [],
                              videos: []
                            });
                            setShowProductForm(true);
                          }}
                        >
                          <Edit size={14} />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => handleDeleteProduct(product.id)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="music" className="admin-tab-content">
              <div className="music-settings">
                <Card>
                  <CardHeader>
                    <CardTitle className="music-section-title">
                      <Music size={20} />
                      Música de Fundo
                    </CardTitle>
                    <div className="music-toggle">
                      <Label>Música Ativada</Label>
                      <Switch
                        checked={settings.music_enabled}
                        onCheckedChange={handleToggleMusic}
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="music-upload-section">
                      <div className="upload-area">
                        <Button
                          variant="outline"
                          onClick={() => {
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.accept = 'audio/*';
                            input.onchange = (e) => {
                              const file = e.target.files[0];
                              if (file) {
                                handleMusicUpload(file);
                              }
                            };
                            input.click();
                          }}
                          disabled={uploadingMusic}
                          className="upload-music-btn"
                        >
                          <Upload size={16} />
                          {uploadingMusic ? 'Enviando...' : 'Adicionar Música MP3'}
                        </Button>
                        <p className="upload-info">
                          Formatos aceitos: MP3, WAV, OGG
                        </p>
                      </div>
                      
                      {settings.music_playlist && settings.music_playlist.length > 0 && (
                        <div className="playlist-section">
                          <h4 className="playlist-title">Repertório ({settings.music_playlist.length} músicas)</h4>
                          <div className="playlist-items">
                            {settings.music_playlist.map((musicUrl, index) => (
                              <div key={index} className="playlist-item">
                                <div className="music-info">
                                  <Music size={16} />
                                  <span className="music-name">
                                    Música {index + 1}
                                  </span>
                                  {index === 0 && (
                                    <Badge variant="secondary" className="current-badge">
                                      Atual
                                    </Badge>
                                  )}
                                </div>
                                <div className="music-actions">
                                  <audio 
                                    controls 
                                    preload="none"
                                    className="music-preview"
                                  >
                                    <source src={`${BACKEND_URL}${musicUrl}`} type="audio/mpeg" />
                                  </audio>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleRemoveMusic(musicUrl)}
                                    className="remove-music-btn"
                                  >
                                    <Trash2 size={14} />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {(!settings.music_playlist || settings.music_playlist.length === 0) && (
                        <div className="empty-playlist">
                          <Music size={48} className="empty-music-icon" />
                          <h4>Nenhuma música adicionada</h4>
                          <p>Adicione arquivos MP3 para criar seu repertório</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="social" className="admin-tab-content">
              <div className="social-settings">
                <Card>
                  <CardHeader>
                    <CardTitle>Links das Redes Sociais</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="social-links-form">
                      <div className="form-group">
                        <Label>Instagram</Label>
                        <Input
                          value={socialSettings.instagram_url}
                          onChange={(e) => setSocialSettings(prev => ({...prev, instagram_url: e.target.value}))}
                          placeholder="https://instagram.com/bemmequer"
                        />
                      </div>
                      <div className="form-group">
                        <Label>Facebook</Label>
                        <Input
                          value={socialSettings.facebook_url}
                          onChange={(e) => setSocialSettings(prev => ({...prev, facebook_url: e.target.value}))}
                          placeholder="https://facebook.com/bemmequer"
                        />
                      </div>
                      <div className="form-group">
                        <Label>Twitter</Label>
                        <Input
                          value={socialSettings.twitter_url}
                          onChange={(e) => setSocialSettings(prev => ({...prev, twitter_url: e.target.value}))}
                          placeholder="https://twitter.com/bemmequer"
                        />
                      </div>
                      <div className="form-group">
                        <Label>YouTube</Label>
                        <Input
                          value={socialSettings.youtube_url}
                          onChange={(e) => setSocialSettings(prev => ({...prev, youtube_url: e.target.value}))}
                          placeholder="https://youtube.com/bemmequer"
                        />
                      </div>
                      <Button onClick={handleSocialSettingsUpdate} className="save-btn">
                        Salvar Links
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="settings" className="admin-tab-content">
              <div className="settings-grid">
                <Card>
                  <CardHeader>
                    <CardTitle>Textos da Página</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="settings-form">
                      <div className="form-group">
                        <Label>Texto de Boas-vindas</Label>
                        <Input
                          value={settings.welcome_text || ''}
                          onChange={(e) => setSettings(prev => ({...prev, welcome_text: e.target.value}))}
                          placeholder="Bem-vindas à Bem m'Quer Moda Feminina"
                        />
                      </div>
                      <div className="form-group">
                        <Label>Título do Catálogo</Label>
                        <Input
                          value={settings.catalog_title || ''}
                          onChange={(e) => setSettings(prev => ({...prev, catalog_title: e.target.value}))}
                          placeholder="Nosso Catálogo"
                        />
                      </div>
                      <div className="form-group">
                        <Label>Endereço da Loja</Label>
                        <Input
                          value={settings.store_address || ''}
                          onChange={(e) => setSettings(prev => ({...prev, store_address: e.target.value}))}
                          placeholder="Rua Exemplo, 123 - Centro, Cidade - Estado"
                        />
                      </div>
                      <div className="form-group">
                        <Label>Telefone da Loja</Label>
                        <Input
                          value={settings.store_phone || ''}
                          onChange={(e) => setSettings(prev => ({...prev, store_phone: e.target.value}))}
                          placeholder="(11) 99999-9999"
                        />
                      </div>
                      <div className="form-group switch-group">
                        <Label>Mostrar Quantidade de Produtos nas Categorias</Label>
                        <Switch
                          checked={settings.show_product_count || false}
                          onCheckedChange={(checked) => setSettings(prev => ({...prev, show_product_count: checked}))}
                        />
                      </div>
                      <Button 
                        onClick={() => handleSocialSettingsUpdate()}
                        className="save-btn"
                      >
                        Salvar Configurações
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Configurações da Senha</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="password-form">
                      <div className="form-group">
                        <Label>Senha Atual</Label>
                        <Input
                          type="password"
                          placeholder="Digite a senha atual"
                        />
                      </div>
                      <div className="form-group">
                        <Label>Nova Senha</Label>
                        <Input
                          type="password"
                          placeholder="Digite a nova senha"
                        />
                      </div>
                      <Button className="save-btn">
                        Alterar Senha
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="system" className="admin-tab-content">
              <div className="system-info">
                <Card>
                  <CardHeader>
                    <CardTitle>Informações do Sistema</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="system-stats">
                      <div className="stat-item">
                        <Label>Total de Produtos</Label>
                        <div className="stat-value">{products.length}</div>
                      </div>
                      <div className="stat-item">
                        <Label>Produtos em Destaque</Label>
                        <div className="stat-value">{products.filter(p => p.featured).length}</div>
                      </div>
                      <div className="stat-item">
                        <Label>Músicas na Playlist</Label>
                        <div className="stat-value">{settings.music_playlist?.length || 0}</div>
                      </div>
                      <div className="stat-item">
                        <Label>Status da Música</Label>
                        <div className="stat-value">
                          {settings.music_enabled ? '🟢 Ativada' : '🔴 Desativada'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="system-actions">
                      <h4>Ações do Sistema</h4>
                      <div className="action-buttons">
                        <Button 
                          variant="outline"
                          onClick={() => window.open('/', '_blank')}
                        >
                          <ExternalLink size={16} />
                          Ver Página Pública
                        </Button>
                        <Button 
                          variant="outline"
                          onClick={() => {
                            navigator.clipboard.writeText(window.location.origin);
                            toast.success('Link copiado!');
                          }}
                        >
                          <Share2 size={16} />
                          Copiar Link da Loja
                        </Button>
                        <Button 
                          variant="outline"
                          onClick={() => {
                            navigator.clipboard.writeText(window.location.origin + '/admin.html');
                            toast.success('Link admin copiado!');
                          }}
                        >
                          <Settings size={16} />
                          Copiar Link Admin
                        </Button>
                      </div>
                    </div>
                    
                    <div className="backup-section">
                      <h4>Backup e Configurações</h4>
                      <p className="backup-info">
                        Todas as suas configurações, produtos, músicas e textos estão sendo salvos automaticamente.
                      </p>
                      <div className="backup-stats">
                        <div className="backup-item">
                          <span>Último backup:</span>
                          <span>Automático (em tempo real)</span>
                        </div>
                        <div className="backup-item">
                          <span>Localização:</span>
                          <span>Banco de dados seguro</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Product Form Dialog */}
      <Dialog open={showProductForm} onOpenChange={setShowProductForm}>
        <DialogContent className="product-form-dialog">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Editar Produto' : 'Novo Produto'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleProductSubmit} className="product-form">
            <div className="form-grid">
              <div className="form-group">
                <Label htmlFor="name">Nome do Produto</Label>
                <Input
                  id="name"
                  value={productForm.name}
                  onChange={(e) => setProductForm(prev => ({...prev, name: e.target.value}))}
                  required
                />
              </div>
              
              <div className="form-group">
                <Label htmlFor="category">Categoria</Label>
                <Select 
                  value={productForm.category} 
                  onValueChange={(value) => setProductForm(prev => ({...prev, category: value}))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="roupas">Roupas</SelectItem>
                    <SelectItem value="acessorios">Acessórios</SelectItem>
                    <SelectItem value="conjuntos">Conjuntos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="form-group">
                <Label htmlFor="price">Preço (R$)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={productForm.price}
                  onChange={(e) => setProductForm(prev => ({...prev, price: e.target.value}))}
                />
              </div>
              
              <div className="form-group switch-group">
                <Label htmlFor="featured">Produto em Destaque</Label>
                <Switch
                  id="featured"
                  checked={productForm.featured}
                  onCheckedChange={(checked) => setProductForm(prev => ({...prev, featured: checked}))}
                />
              </div>
            </div>
            
            <div className="form-group">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                value={productForm.description}
                onChange={(e) => setProductForm(prev => ({...prev, description: e.target.value}))}
                rows={3}
                required
              />
            </div>
            
            <div className="media-section">
              <div className="media-group">
                <Label>Mídia (Imagens ou Vídeos)</Label>
                <div className="media-actions">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*,video/*';
                      input.multiple = true;
                      input.onchange = (e) => {
                        const files = Array.from(e.target.files);
                        files.forEach(file => {
                          if (file.type.startsWith('image/')) {
                            setProductForm(prev => ({...prev, images: [...prev.images, file]}));
                          } else if (file.type.startsWith('video/')) {
                            setProductForm(prev => ({...prev, videos: [...prev.videos, file]}));
                          }
                        });
                      };
                      input.click();
                    }}
                  >
                    <Upload size={16} />
                    Escolher Mídia
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => openCameraForMedia('image')}
                  >
                    <Camera size={16} />
                    Foto
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => openCameraForMedia('video')}
                  >
                    <Camera size={16} />
                    Vídeo
                  </Button>
                </div>
                {(productForm.images.length > 0 || productForm.videos.length > 0) && (
                  <div className="selected-files">
                    {productForm.images.map((file, index) => (
                      <Badge key={`img-${index}`} variant="secondary">
                        📷 {file.name}
                      </Badge>
                    ))}
                    {productForm.videos.map((file, index) => (
                      <Badge key={`vid-${index}`} variant="secondary">
                        🎥 {file.name}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-actions">
              <Button type="button" variant="outline" onClick={() => setShowProductForm(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="save-btn">
                {editingProduct ? 'Atualizar' : 'Criar'} Produto
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Social Post Form Dialog */}
      <Dialog open={showSocialPostForm} onOpenChange={setShowSocialPostForm}>
        <DialogContent className="social-form-dialog">
          <DialogHeader>
            <DialogTitle>Criar Post para Redes Sociais</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSocialPost} className="social-form">
            <div className="form-group">
              <Label>Rede Social</Label>
              <Select 
                value={socialForm.platform} 
                onValueChange={(value) => setSocialForm(prev => ({...prev, platform: value}))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="twitter">Twitter</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="form-group">
              <Label>Produto (opcional)</Label>
              <Select 
                value={socialForm.product_id} 
                onValueChange={(value) => setSocialForm(prev => ({...prev, product_id: value}))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um produto" />
                </SelectTrigger>
                <SelectContent>
                  {products.map(product => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="form-group">
              <Label>Mensagem</Label>
              <Textarea
                value={socialForm.message}
                onChange={(e) => setSocialForm(prev => ({...prev, message: e.target.value}))}
                rows={4}
                placeholder="Digite sua mensagem para o post..."
                required
              />
            </div>
            
            <div className="media-section">
              <div className="media-group">
                <Label>Mídia para o Post</Label>
                <div className="media-actions">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*';
                      input.onchange = (e) => {
                        setSocialForm(prev => ({...prev, image: e.target.files[0]}));
                      };
                      input.click();
                    }}
                  >
                    <Upload size={16} />
                    Escolher Imagem
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'video/*';
                      input.onchange = (e) => {
                        setSocialForm(prev => ({...prev, video: e.target.files[0]}));
                      };
                      input.click();
                    }}
                  >
                    <Upload size={16} />
                    Escolher Vídeo
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*';
                      input.capture = 'environment';
                      input.onchange = (e) => {
                        setSocialForm(prev => ({...prev, image: e.target.files[0]}));
                      };
                      input.click();
                    }}
                  >
                    <Camera size={16} />
                    Câmera
                  </Button>
                </div>
                {(socialForm.image || socialForm.video) && (
                  <div className="selected-files">
                    {socialForm.image && (
                      <Badge variant="secondary">📷 {socialForm.image.name}</Badge>
                    )}
                    {socialForm.video && (
                      <Badge variant="secondary">🎥 {socialForm.video.name}</Badge>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-actions">
              <Button type="button" variant="outline" onClick={() => setShowSocialPostForm(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="save-btn">
                <Share2 size={16} />
                Criar Post
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AppContent() {
  const location = useLocation();
  
  // Determine which page to show based on pathname
  if (location.pathname === '/admin.html' || location.pathname === '/admin') {
    return <AdminPage />;
  }
  
  return <PublicPage />;
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;