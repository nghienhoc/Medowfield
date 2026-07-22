// code cải tiến
function countSteps(state, robot, memory) {
  for (let steps = 0; ; steps++) {
    if (state.parcels.length == 0) return steps;
    let action = robot(state, memory);
    state = state.move(action.direction);
    memory = action.memory;
  }
}

// Hàm so sánh hai robot
function compareRobots(robot1, memory1, robot2, memory2) {
  let totalSteps1 = 0;
  let totalSteps2 = 0;
  const numTasks = 100;

  for (let i = 0; i < numTasks; i++) {
    // Tạo cùng một trạng thái xuất phát cho cả 2 robot
    let task = VillageState.random();
    totalSteps1 += countSteps(task, robot1, memory1);
    totalSteps2 += countSteps(task, robot2, memory2);
  }

  console.log(
    `Robot 1 finished with average ${totalSteps1 / numTasks} steps per task.`,
  );
  console.log(
    `Robot 2 finished with average ${totalSteps2 / numTasks} steps per task.`,
  );
}

// Chạy thử nghiệm so sánh routeRobot và goalOrientedRobot
compareRobots(routeRobot, [], goalOrientedRobot, []);

// Robot lười biếng: Chọn lộ trình tối ưu nhất dựa trên tất cả các bưu kiện
function lazyRobot({ location, parcels }, route) {
  if (route.length == 0) {
    // Tính toán lộ trình cho TẤT CẢ các bưu kiện
    let routes = parcels.map((parcel) => {
      if (parcel.location != location) {
        // Trường hợp 1: Bưu kiện chưa được nhặt -> Tìm đường tới nhặt
        return {
          route: findRoute(roadGraph, location, parcel.location),
          pickUp: true,
        };
      } else {
        // Trường hợp 2: Bưu kiện đã trên xe -> Tìm đường tới nơi giao
        return {
          route: findRoute(roadGraph, location, parcel.address),
          pickUp: false,
        };
      }
    });

    // Hàm đánh giá để chọn lộ trình tối ưu nhất
    function score({ route, pickUp }) {
      // Ưu tiên đường ngắn hơn.
      // Nếu là hành động nhặt hàng (pickUp), điểm số được "thưởng" (trừ đi 0.5) để ưu tiên nhặt tiện đường.
      return (pickUp ? 0.5 : 0) - route.length;
    }

    // Chọn lộ trình có điểm số cao nhất (tức chi phí/quãng đường tối ưu nhất)
    route = routes.reduce((a, b) => (score(a) > score(b) ? a : b)).route;
  }

  return { direction: route[0], memory: route.slice(1) };
}
// Hàm đánh giá để chọn lộ trình tối ưu nhất
function score({ route, pickUp }) {
  return (pickUp ? 0.5 : 0) - route.length; // Quãng đường càng dài (route.length) thì điểm càng thấp (dấu âm - route.length)
  // Nếu hành động đó là nhặt hàng (pickUp: true), robot được "cộng thưởng" 0.5 điểm.
}

// Quyết định tối ưu bằng Array.prototype.reduce
route = routes.reduce((a, b) => (score(a) > score(b) ? a : b)).route; // Duyệt qua danh sách các lộ trình đã được tính toán, so sánh điểm số score và trích xuất lộ trình có điểm cao nhất.
