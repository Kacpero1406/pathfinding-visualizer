# Szukanie drogi

Rysujesz ściany i błoto, a potem oglądasz, jak cztery algorytmy szukają drogi do celu.

**[Otwórz aplikację](https://kacpero1406.github.io/pathfinding-visualizer/)**

![Porównanie czterech algorytmów](docs/screenshot.png)

## Funkcje

- animacja krok po kroku i porównanie wszystkich algorytmów w tabeli
- losowy labirynt, własne ściany i pola o wyższym koszcie
- link, który otwiera dokładnie tę samą planszę

| Algorytm | Uwzględnia koszt pola | Kieruje się w stronę celu | Zawsze najtańsza droga |
|---|---|---|---|
| A* | tak | tak | tak |
| Zachłanny | nie | tak | nie |
| Dijkstra | tak | nie | tak |
| BFS | nie | nie | tylko bez błota |

## Uruchomienie

```bash
npm start      # serwer lokalny, potrzebny Node.js
```

## Jak to działa

- Wejście w błoto kosztuje 5, a w puste pole 1.
- Kolejka priorytetowa to własny kopiec binarny.
- Test na 40 losowych labiryntach potwierdza, że A* znajduje drogę o tym samym koszcie co Dijkstra i nie sprawdza więcej pól.
- Plansza w linku jest skompresowana, a uszkodzony link jest odrzucany.

## Ograniczenia

Ruch jest możliwy tylko w czterech kierunkach. Rozmiar planszy zależy od szerokości ekranu.

## Testy

```bash
npm test
```

## Technologie

JavaScript bez frameworka i zewnętrznych bibliotek, moduły ES, testy `node:test`, GitHub Actions, GitHub Pages.

---

[Więcej moich projektów](https://github.com/Kacpero1406)
