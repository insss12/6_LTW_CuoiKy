import { useState } from "react";

import CategoryTabs from "../components/CategoryTabs";
import EmptyState from "../components/EmptyState";
import RecipeCard from "../components/RecipeCard";
import RecipeFilters from "../components/RecipeFilters";
import SearchBox from "../components/SearchBox";
import SectionHeading from "../components/SectionHeading";
import useCategories from "../hooks/useCategories";
import useDebounce from "../hooks/useDebounce";
import useRecipeList from "../hooks/useRecipeList";

const PAGE_SIZE = 9;

function CommunityRecipesPage() {
  const [keyword, setKeyword] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [maxTime, setMaxTime] = useState("");
  const [sort, setSort] = useState("");

  const { categories } = useCategories();

  // Chờ người dùng gõ xong mới gọi server
  const debouncedKeyword = useDebounce(keyword.trim(), 400);
  const debouncedIngredients = useDebounce(ingredients.trim(), 400);

  const { items, total, loading, loadingMore, error, hasMore, loadMore } =
    useRecipeList(
      { q: debouncedKeyword, ingredients: debouncedIngredients, category: categoryId, difficulty, maxTime, sort },
      { limit: PAGE_SIZE }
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
        <h1>Công thức cộng đồng</h1>

        <p>
          Tất cả công thức được chia sẻ trên Bếp Nhà,
          <br />
          do thành viên đăng và đã được Admin duyệt.
        </p>
      </section>

      <SearchBox
        title="Tìm kiếm công thức"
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

      <section className="simple-recipes">
        <SectionHeading title="Tất cả công thức" />

        {loading ? (
          <p>Đang tải công thức...</p>
        ) : error ? (
          <EmptyState title="Không tải được công thức" message={error} />
        ) : (
          <>
            <p>Có {total} công thức.</p>

            {items.length === 0 ? (
              <EmptyState
                title="Không tìm thấy công thức"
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

            {hasMore && (
              <div className="load-more-wrap">
                <button
                  type="button"
                  className="load-more-button"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? "Đang tải..." : "Xem thêm"}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default CommunityRecipesPage;
