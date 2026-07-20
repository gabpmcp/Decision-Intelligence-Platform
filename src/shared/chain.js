// Infix pipe, `.then()`-style but synchronous — no Promise semantics, just value -> value.
// chain(x).then(f).then(g).value()  instead of  pipe(f, g)(x)
export const chain = (value) => ({
  then: (fn) => chain(fn(value)),
  value: () => value,
});
