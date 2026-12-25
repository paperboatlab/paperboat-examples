# The pendulum on a cart, with the control toolkit's blocks for its flows.
cmake_minimum_required(VERSION 3.25)
project(paperboat_pendulum LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

if(NOT PAPERBOAT_ENGINE_DIR)
  # A simplicial checkout next to this repository (paperboat-examples/simplicial/ctl-05-pendulum/station/).
  foreach(dir "${CMAKE_CURRENT_LIST_DIR}/../../../../simplicial/engine")
    if(EXISTS "${dir}/CMakeLists.txt")
      set(PAPERBOAT_ENGINE_DIR "${dir}")
      break()
    endif()
  endforeach()
endif()
if(PAPERBOAT_ENGINE_DIR)
  set(PAPERBOAT_ENGINE_DIR "${PAPERBOAT_ENGINE_DIR}" CACHE PATH "Paperboat engine sources")
  add_subdirectory(${PAPERBOAT_ENGINE_DIR} paperboat EXCLUDE_FROM_ALL)
else()
  # An installed paperboat: its SDK, with the toolkits `paperboat package install` built as
  # paperboat::toolkit_<name> (paperboat#354).
  find_package(Paperboat 0.1 CONFIG REQUIRED)
  add_library(paperboat_warnings INTERFACE)
  target_link_libraries(paperboat_warnings INTERFACE paperboat::warnings)
endif()

# The control toolkit and the optimization toolkit it links: the engine's installed copies, or checkouts next to this
# repository.
foreach(toolkit optimization control)
  if(NOT TARGET paperboat::toolkit_${toolkit})
    foreach(dir
        "${PAPERBOAT_ENGINE_DIR}/toolkit/${toolkit}"
        "${CMAKE_CURRENT_LIST_DIR}/../../../../simplicial-toolkit-${toolkit}/engine/toolkit/${toolkit}")
      if(EXISTS "${dir}/toolkit.toml")
        add_subdirectory("${dir}" "${CMAKE_CURRENT_BINARY_DIR}/${toolkit}-toolkit")
        break()
      endif()
    endforeach()
  endif()
  if(NOT TARGET paperboat::toolkit_${toolkit})
    message(FATAL_ERROR "The ${toolkit} toolkit is not installed (paperboat package install control)")
  endif()
endforeach()

add_executable(paperboat-pendulum main.cpp domain/pendulum.cpp)
target_include_directories(paperboat-pendulum PRIVATE ${CMAKE_CURRENT_SOURCE_DIR})
target_link_libraries(paperboat-pendulum PRIVATE paperboat::core paperboat::toolkit_control paperboat_warnings)
target_compile_definitions(paperboat-pendulum PRIVATE
  PAPERBOAT_DESCRIPTOR="${CMAKE_CURRENT_SOURCE_DIR}/descriptor.toml")
