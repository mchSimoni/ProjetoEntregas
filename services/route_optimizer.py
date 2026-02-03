"""
Algoritmo de otimização: Vizinho Mais Próximo (Nearest Neighbor).
Entrada: matriz de distâncias (metros) NxN onde N inclui a origem no índice 0.
Retorna uma lista de índices representando a ordem de visita (começando por 0).
"""
from typing import List

def nearest_neighbor_route(distance_matrix: List[List[dict]]) -> List[int]:
    n = len(distance_matrix)
    if n == 0:
        return []
    visited = [False] * n
    route = [0]
    visited[0] = True
    for _ in range(n - 1):
        last = route[-1]
        next_idx = None
        min_d = float('inf')
        for j in range(n):
            if not visited[j]:
                d = distance_matrix[last][j]["distance"]
                if d < min_d:
                    min_d = d
                    next_idx = j
        if next_idx is None:
            break
        visited[next_idx] = True
        route.append(next_idx)
    return route
