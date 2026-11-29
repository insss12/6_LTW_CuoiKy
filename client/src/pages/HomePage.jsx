import { useState } from "react";
import { Link } from "react-router-dom";

import CategoryTabs from "../components/CategoryTabs";
import EmptyState from "../components/EmptyState";
import RecipeCard from "../components/RecipeCard";
import RecipeFilters from "../components/RecipeFilters";
import SearchBox from "../components/SearchBox";
import SectionHeading from "../components/SectionHeading";
import useCategories from "../hooks/useCategories";
import useDebounce from "../hooks/useDebounce";
import useRecipeList from "../hooks/useRecipeList";

const FEATURED_COUNT = 8;

function HomePage() {
  const [keyword, setKeyword] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [maxTime, setMaxTime] = useState("");
  const [sort, setSort] = useState("");

  const { categories } = useCategories();
  const debouncedKeyword = useDebounce(keyword.trim(), 400);
  const debouncedIngredients = useDebounce(ingredients.trim(), 400);

  const { items, total, loading, error } = useRecipeList(
    { q: debouncedKeyword, ingredients: debouncedIngredients, category: categoryId, difficulty, maxTime, sort },
    { limit: FEATURED_COUNT }
  );

  function handleReset() {
    setKeyword("");
    setIngredients("");
    setCategoryId("");
    setDifficulty("");
    setMaxTime("");
    setSort("");
  }

  return (
    <div className="simple-home">
      <section className="simple-intro">
        <h1>Sổ tay công thức nấu ăn</h1>

        <p>
          Chào mừng bạn đến với Bếp Nhà!
          <br />
          Cùng khám phá và chia sẻ những công thức
          nấu ăn ngon cho mỗi bữa cơm gia đình.
        </p>

        <button
          type="button"
          onClick={() =>
            document
              .getElementById("cong-thuc")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        >
          Khám phá công thức
        </button>
      </section>

      <SearchBox
        title="Tìm kiếm món ăn"
        keyword={keyword}
        onKeywordChange={setKeyword}
        ingredients={ingredients}
        onIngredientsChange={setIngredients}
        onReset={handleReset}
      />

      <section className="simple-category">
        <SectionHeading title="Danh mục món ăn" />

        <CategoryTabs
          categories={categories}
          activeId={categoryId}
          onChange={setCategoryId}
        />

        <RecipeFilters
          difficulty={difficulty}
          onDifficultyChange={setDifficulty}
          maxTime={maxTime}
          onMaxTimeChange={setMaxTime}
          sort={sort}
          onSortChange={setSort}
        />
      </section>

      <section className="simple-recipes" id="cong-thuc">
        <div className="section-title-row">
          <SectionHeading title="Món ngon nổi bật" />

          <Link to="/cong-dong" className="section-title-link">
            Xem tất cả công thức cộng đồng →
          </Link>
        </div>

        {loading ? (
          <p>Đang tải công thức...</p>
        ) : error ? (
          <EmptyState title="Không tải được công thức" message={error} />
        ) : (
          <>
            <p>
              Hiển thị {items.length} / {total} công thức.
            </p>

            {items.length === 0 ? (
              <EmptyState
                title="Không tìm thấy món ăn"
                message={
                  debouncedIngredients
                  ? "Chưa có món nào dùng các nguyên liệu này. Hãy thử bớt nguyên liệu hoặc đổi tên khác."
                  : "Hãy thử tìm kiếm bằng tên món khác."
                }
                actionLabel="Xóa bộ lọc"
                onAction={handleReset}
              />
            ) : (
              <div className="simple-recipe-list">
                {items.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            )}

            {total > FEATURED_COUNT && (
              <div className="load-more-wrap">
                <Link to="/cong-dong" className="load-more-button">
                  Xem thêm {total - FEATURED_COUNT} công thức
                </Link>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default HomePage;
