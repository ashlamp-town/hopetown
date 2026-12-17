if(new URLSearchParams(location.search).has('demo'))await import('./showcase.js?v=20261217a');
else await import('./arena.js?v=20261217a');
