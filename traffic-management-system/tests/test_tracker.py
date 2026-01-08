import pytest
from src.tracker import CentroidTracker


def test_centroid_tracker_register_and_update():
    ct = CentroidTracker(max_disappeared=5, max_distance=100)
    # initial frame with one box
    rects1 = [(10, 10, 60, 60)]
    objs1 = ct.update(rects1)
    assert len(objs1) == 1
    ids = list(objs1.keys())
    oid = ids[0]
    c1 = objs1[oid]
    assert isinstance(c1, tuple)

    # next frame, box moved slightly
    rects2 = [(15, 20, 65, 70)]
    objs2 = ct.update(rects2)
    # same object should persist
    assert oid in objs2
    c2 = objs2[oid]
    assert c1 != c2

    # no boxes -> should increment disappeared but not deregister immediately
    objs3 = ct.update([])
    assert isinstance(objs3, dict)


if __name__ == '__main__':
    pytest.main(["-q"])
