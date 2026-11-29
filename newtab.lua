-- Makale (DOI ve diğer dış bağlantılar), PDF'ler (ders notları, izlence, CV, BibTeX)
-- ve simülatörler yeni sekmede açılır.
function Link(el)
  local t = el.target
  if t:match("^https?://") or t:match("%.pdf$") or t:match("%.pdf#") or t:match("%.bib$")
     or t:match("sim/[^/]+%.html") then
    el.attributes["target"] = "_blank"
    el.attributes["rel"] = "noopener"
  end
  return el
end
