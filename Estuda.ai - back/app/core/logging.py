import logging, sys
def setup_logging(level=logging.INFO):
    fmt='%(asctime)s %(levelname)s [%(name)s] %(message)s'
    h=logging.StreamHandler(sys.stdout)
    h.setFormatter(logging.Formatter(fmt))
    r=logging.getLogger(); r.setLevel(level)
    if not r.handlers: r.addHandler(h)
    return r
