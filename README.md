# Szukanie drogi

Rysujesz ściany i błoto, a potem oglądasz, jak BFS, Dijkstra i A* szukają drogi do celu.

**[Otwórz aplikację](https://kacpero1406.github.io/pathfinding-visualizer/)**

![Labirynt z drogą znalezioną przez A*](docs/screenshot.png)

| Algorytm | Uwzględnia koszt pola | Kieruje się w stronę celu |
|---|---|---|
| BFS | nie | nie |
| Dijkstra | tak | nie |
| A* | tak | tak |

Wejście w błoto kosztuje 5, a w puste pole 1. Test na 40 losowych labiryntach potwierdza, że A* znajduje drogę o tym samym koszcie co Dijkstra i nie sprawdza więcej pól. Kolejka priorytetowa to własny kopiec binarny.

## Uruchomienie

```bash
npm start
npm test
```

Bez frameworka i bez zewnętrznych bibliotek. Logika jest oddzielona od strony, dlatego testy działają w samym Node.js.
