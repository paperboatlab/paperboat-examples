// A pendulum on a cart: a force pushes the cart along its rail, a rod with a ball at its end stands on the cart on a hinge.
// Its states are the cart's position and speed and the rod's angle from upright (rad, positive to the right) and its rate.
#include "domain/pendulum.hpp"

#include <array>
#include <cmath>
#include <cstddef>
#include <numbers>
#include <span>
#include <string>
#include <vector>

namespace pendulum {
namespace {

using paperboat::Values;
using paperboat::get_or;

constexpr double g = 9.81;

class Cart final : public paperboat::NumericModel {
 public:
  explicit Cart(const Values& p)
      : NumericModel({0.0, 0.0, get_or(p, "angle0") * std::numbers::pi / 180.0, 0.0}), M_(get_or(p, "M", 1.0)),
        m_(get_or(p, "m", 0.2)), l_(get_or(p, "l", 0.5)), b_(get_or(p, "b", 0.1)) {}

  // The ball is all of the rod's mass m, at its length l; b is the cart's friction.
  void derivatives_into(double, std::span<const double> x, std::span<const double> u,
                        std::span<double> dx) const override {
    const double s = std::sin(x[2]), c = std::cos(x[2]);
    const double a = (u[0] - b_ * x[1] + m_ * l_ * x[3] * x[3] * s - m_ * g * s * c) / (M_ + m_ * s * s);
    dx[0] = x[1];
    dx[1] = a;
    dx[2] = x[3];
    dx[3] = (g * s - a * c) / l_;
  }
  void outputs_into(double, std::span<const double> x, std::span<const double>, std::span<double> y) const override {
    for (std::size_t i = 0; i < 4; ++i) y[i] = x[i];
  }
  std::vector<paperboat::toolkit::StateDef> states() const override {
    return {{.id = "position", .unit = "m"}, {.id = "speed", .unit = "m/s"}, {.id = "angle", .unit = "rad"}, {.id = "rate", .unit = "rad/s"}};
  }
  std::vector<paperboat::Entity> entities(const std::string& id, double z) const override {
    const double p = x()[0], angle = x()[2], top = 0.1;
    const std::array<double, 3> ball{p + l_ * std::sin(angle), top + l_ * std::cos(angle), z};
    return {{.id = id + "/rail", .shape = "box", .pos = {0, -0.06, z}, .size = {3, 0.02, 0.1}, .color = "#9a9a94"},
            {.id = id + "/cart", .shape = "box", .pos = {p, 0.025, z}, .size = {0.3, 0.15, 0.2}, .color = "#5a5a55"},
            {.id = id + "/rod", .shape = "line", .pos = {p, top, z}, .color = "#5a5a55", .to = ball},
            {.id = id + "/ball", .shape = "sphere", .pos = ball, .size = {0.05, 0, 0}, .color = "#b85c3c"}};
  }

 private:
  double M_, m_, l_, b_;
};

}  // namespace

void add_blocks(paperboat::Registry& registry) {
  registry.add(paperboat::define_object<Cart>(
      "pendulum", {.type = "cart",
                   .label = "Pendulum on a cart",
                   .props = {{.id = "M", .default_value = 1.0, .unit = "kg"},
                             {.id = "m", .default_value = 0.2, .unit = "kg"},
                             {.id = "l", .default_value = 0.5, .unit = "m"},
                             {.id = "b", .default_value = 0.1, .unit = "N.s/m"},
                             {.id = "angle0", .default_value = 0.0, .unit = "deg"}},
                   .block = paperboat::BlockDef{.type = "cart",
                                                .label = "Pendulum on a cart",
                                                .kind = paperboat::Kind::Source,
                                                .inputs = {{.id = "force", .unit = "N"}},
                                                .outputs = {{.id = "position", .unit = "m"},
                                                            {.id = "speed", .unit = "m/s"},
                                                            {.id = "angle", .unit = "rad"},
                                                            {.id = "rate", .unit = "rad/s"}}}}));
}

}  // namespace pendulum
