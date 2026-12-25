// The pendulum's station: the cart, the built-in blocks and the control toolkit's.
#include <paperboat/sdk.hpp>
#include <paperboat/toolkit/control.hpp>

#include "domain/pendulum.hpp"

int main(int argc, char** argv) {
  static const paperboat::Registry registry = [] {
    paperboat::Registry r = paperboat::builtins();
    paperboat::toolkit::control::register_control(r);
    pendulum::add_blocks(r);
    return r;
  }();
  static const paperboat::Catalog catalog = paperboat::load_descriptor_file(PAPERBOAT_DESCRIPTOR, registry);
  return paperboat::main({.engine = "pendulum-on-a-cart", .catalog = &catalog, .run = {.dt = 0.01, .duration = 12.0}}, argc, argv, 8792);
}
