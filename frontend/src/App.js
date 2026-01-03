import { useState, useEffect } from "react";
import "@/App.css";
import axios from "axios";
import { toast } from "sonner";
import { Heart, Share2, Skull } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CATEGORIES = [
  { id: "general", label: "GENERAL", emoji: "💀" },
  { id: "death", label: "DEATH", emoji: "⚰️" },
  { id: "existential", label: "EXISTENTIAL", emoji: "🌀" },
  { id: "society", label: "SOCIETY", emoji: "🏚️" },
  { id: "relationships", label: "RELATIONSHIPS", emoji: "💔" },
];

function App() {
  const [currentJoke, setCurrentJoke] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("general");
  const [isGenerating, setIsGenerating] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [allJokes, setAllJokes] = useState([]);

  useEffect(() => {
    fetchFavorites();
    fetchAllJokes();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await axios.get(`${API}/jokes/favorites`);
      setFavorites(response.data);
    } catch (e) {
      console.error("Error fetching favorites:", e);
    }
  };

  const fetchAllJokes = async () => {
    try {
      const response = await axios.get(`${API}/jokes`);
      setAllJokes(response.data);
    } catch (e) {
      console.error("Error fetching jokes:", e);
    }
  };

  const generateJoke = async () => {
    setIsGenerating(true);
    try {
      const response = await axios.post(`${API}/jokes/generate`, {
        category: selectedCategory,
      });
      setCurrentJoke(response.data);
      fetchAllJokes();
      toast.success("JOKE GENERATED");
    } catch (e) {
      console.error("Error generating joke:", e);
      toast.error("FAILED TO GENERATE JOKE");
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleFavorite = async (jokeId) => {
    try {
      const response = await axios.post(`${API}/jokes/favorite`, {
        joke_id: jokeId,
      });
      
      if (response.data.is_favorite) {
        toast.success("ADDED TO FAVORITES");
      } else {
        toast.success("REMOVED FROM FAVORITES");
      }
      
      fetchFavorites();
      fetchAllJokes();
      
      if (currentJoke && currentJoke.id === jokeId) {
        setCurrentJoke({
          ...currentJoke,
          is_favorite: response.data.is_favorite,
        });
      }
    } catch (e) {
      console.error("Error toggling favorite:", e);
      toast.error("FAILED TO UPDATE FAVORITE");
    }
  };

  const shareJoke = () => {
    if (currentJoke) {
      navigator.clipboard.writeText(currentJoke.text);
      toast.success("COPIED TO CLIPBOARD");
    }
  };

  const isCurrentJokeFavorite = () => {
    if (!currentJoke) return false;
    const joke = allJokes.find(j => j.id === currentJoke.id);
    return joke ? joke.is_favorite : false;
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-12">
      {/* Header */}
      <header className="mb-12">
        <div className="flex items-center gap-4 mb-4">
          <Skull className="w-12 h-12 text-primary" strokeWidth={2} />
          <h1 className="font-unbounded font-black text-4xl md:text-5xl uppercase tracking-tighter text-foreground leading-none">
            JOKE<span className="text-primary">ABYSS</span>
          </h1>
        </div>
        <p className="text-muted-foreground font-mono text-sm uppercase tracking-wide">
          AI-POWERED DARK HUMOR GENERATOR
        </p>
      </header>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content - Left Side */}
        <div className="lg:col-span-2 space-y-8">
          {/* Category Selector */}
          <div className="space-y-4">
            <h2 className="font-unbounded font-bold text-sm uppercase tracking-wider text-foreground">
              SELECT CATEGORY
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  data-testid={`category-${cat.id}`}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={
                    `p-4 border-2 font-mono text-xs uppercase tracking-wide transition-all duration-100 ${
                      selectedCategory === cat.id
                        ? "bg-primary text-primary-foreground border-primary shadow-brutal-hover"
                        : "bg-card text-foreground border-border hover:border-primary shadow-brutal"
                    }`
                  }
                >
                  <div className="text-2xl mb-2">{cat.emoji}</div>
                  <div>{cat.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Joke Display */}
          <div className="bg-card border-2 border-border p-8 md:p-12 shadow-brutal min-h-[400px] flex flex-col justify-center">
            {isGenerating ? (
              <div className="flex flex-col items-center gap-6">
                <div className="text-primary text-6xl animate-pulse">💀</div>
                <p className="font-mono text-lg uppercase tracking-wide text-primary animate-pulse">
                  GENERATING DARKNESS<span className="animate-pulse">...</span>
                </p>
              </div>
            ) : currentJoke ? (
              <div className="space-y-8">
                <div className="flex items-start justify-between gap-4">
                  <p className="font-mono text-xl md:text-2xl text-foreground leading-relaxed">
                    {currentJoke.text}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-6 border-t border-border">
                  <span className="font-mono text-xs uppercase tracking-wide text-accent">
                    {currentJoke.category}
                  </span>
                  <div className="flex gap-3">
                    <button
                      data-testid="favorite-btn"
                      onClick={() => toggleFavorite(currentJoke.id)}
                      className={
                        `p-3 border-2 transition-all duration-100 ${
                          isCurrentJokeFavorite()
                            ? "bg-secondary text-secondary-foreground border-secondary"
                            : "bg-card text-foreground border-border hover:border-secondary"
                        }`
                      }
                    >
                      <Heart
                        className="w-5 h-5"
                        fill={isCurrentJokeFavorite() ? "currentColor" : "none"}
                      />
                    </button>
                    <button
                      data-testid="share-btn"
                      onClick={shareJoke}
                      className="p-3 border-2 border-border bg-card text-foreground hover:border-accent transition-all duration-100"
                    >
                      <Share2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <div className="text-6xl mb-4">💀</div>
                <p className="font-mono text-lg uppercase tracking-wide text-muted-foreground">
                  READY TO DESCEND?
                </p>
                <p className="font-mono text-sm text-muted-foreground">
                  Select a category and generate your first dark joke
                </p>
              </div>
            )}
          </div>

          {/* Generate Button */}
          <button
            data-testid="generate-btn"
            onClick={generateJoke}
            disabled={isGenerating}
            className="w-full py-6 px-8 bg-primary text-primary-foreground border-2 border-primary font-unbounded font-black text-xl uppercase tracking-tighter shadow-brutal hover:shadow-brutal-hover hover:translate-x-[-2px] hover:translate-y-[-2px] active:shadow-brutal-active transition-all duration-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? "GENERATING..." : "GENERATE JOKE"}
          </button>
        </div>

        {/* Sidebar - Right Side */}
        <div className="space-y-6">
          {/* Toggle Button */}
          <div className="flex gap-2">
            <button
              onClick={() => setShowFavorites(false)}
              className={
                `flex-1 py-3 px-4 border-2 font-mono text-xs uppercase tracking-wide transition-all duration-100 ${
                  !showFavorites
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-foreground border-border hover:border-primary"
                }`
              }
            >
              RECENT
            </button>
            <button
              onClick={() => setShowFavorites(true)}
              className={
                `flex-1 py-3 px-4 border-2 font-mono text-xs uppercase tracking-wide transition-all duration-100 ${
                  showFavorites
                    ? "bg-secondary text-secondary-foreground border-secondary"
                    : "bg-card text-foreground border-border hover:border-secondary"
                }`
              }
            >
              FAVORITES ({favorites.length})
            </button>
          </div>

          {/* Jokes List */}
          <div className="bg-card border-2 border-border shadow-brutal max-h-[600px] overflow-y-auto">
            {/* Terminal Header */}
            <div className="border-b border-border p-3 flex items-center gap-2">
              <div className="flex gap-2">
                <div className="w-3 h-3 bg-destructive"></div>
                <div className="w-3 h-3 bg-[#FFD700]"></div>
                <div className="w-3 h-3 bg-primary"></div>
              </div>
              <span className="font-mono text-xs text-muted-foreground ml-2">
                {showFavorites ? "favorites.log" : "recent.log"}
              </span>
            </div>

            {/* Jokes List Content */}
            <div className="p-4 space-y-3">
              {(showFavorites ? favorites : allJokes.slice(0, 10)).length === 0 ? (
                <p className="font-mono text-sm text-muted-foreground text-center py-8">
                  {showFavorites ? "NO FAVORITES YET" : "NO JOKES YET"}
                </p>
              ) : (
                (showFavorites ? favorites : allJokes.slice(0, 10)).map((joke) => (
                  <div
                    key={joke.id}
                    className="p-3 border border-border bg-background hover:border-primary transition-all duration-100 cursor-pointer group"
                    onClick={() => setCurrentJoke(joke)}
                  >
                    <p className="font-mono text-xs text-foreground line-clamp-2 mb-2">
                      {joke.text}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase text-accent">
                        {joke.category}
                      </span>
                      {joke.is_favorite && (
                        <Heart className="w-3 h-3 text-secondary" fill="currentColor" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;