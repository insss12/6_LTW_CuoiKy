// Tiêu đề của một khu vực trên trang, có thể kèm dòng nhỏ phía trên và mô tả phía dưới.
function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="section-heading">
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}

      <h2>{title}</h2>

      {description && <p>{description}</p>}
    </div>
  );
}

export default SectionHeading;
