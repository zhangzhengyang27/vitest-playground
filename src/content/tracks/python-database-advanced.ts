/**
 * Python 全栈轨道 - Phase 5 数据库进阶选修。
 *
 * 用 SQLite 兼容语法练习 SQL 聚合、JOIN、事务、窗口函数、UPSERT，
 * 再用 SQLAlchemy 2.0 练习模型查询、关系、事务、分页与聚合。
 * 全部 optional，不计入当前 30 节就业证书。
 */
import type { Chapter, Lesson } from '../../pages/vitest-learn/types';

const optionalLesson = (value: Lesson): Lesson => ({
  runtime: 'pytest',
  optional: true,
  ...value,
});

export const pythonDatabaseAdvanced: Chapter = {
  key: 'python-database-advanced',
  title: '数据库进阶',
  description:
    '从 SQL 到 SQLAlchemy：GROUP BY、JOIN、事务、窗口函数、UPSERT、ORM 查询、关系、分页与聚合。课堂用 SQLite 内存库保证可重复，语法可直接迁移到 PostgreSQL。属于进阶选修，不计入当前 30 节就业证书。',
  lessons: [
    optionalLesson({
      key: 'sql-group-by',
      title: '8.1 GROUP BY 聚合',
      description: '按部门汇总薪资，练习 GROUP BY、SUM 与 ORDER BY。',
      code: `import sqlite3


def department_totals(conn: sqlite3.Connection) -> list[tuple[str, int]]:
    # TODO: 按 department 汇总 salary，按部门名排序
    pass
`,
      solution: `import sqlite3


def department_totals(conn: sqlite3.Connection) -> list[tuple[str, int]]:
    rows = conn.execute(
        """
        SELECT department, SUM(salary)
        FROM employees
        GROUP BY department
        ORDER BY department
        """
    ).fetchall()
    return [(row[0], row[1]) for row in rows]
`,
      grader: `import sqlite3
from lesson import department_totals


def make_conn():
    conn = sqlite3.connect(":memory:")
    conn.executescript(
        """
        CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
        INSERT INTO employees (name, department, salary) VALUES
          ('Ada', 'eng', 100),
          ('Lin', 'eng', 200),
          ('Sam', 'sales', 150);
        """
    )
    return conn


def test_groups_and_sums():
    conn = make_conn()
    try:
        assert department_totals(conn) == [("eng", 300), ("sales", 150)]
    finally:
        conn.close()
`,
      hiddenGrader: `import sqlite3
from lesson import department_totals


def test_hidden_multiple_departments():
    conn = sqlite3.connect(":memory:")
    conn.executescript(
        """
        CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
        INSERT INTO employees (name, department, salary) VALUES
          ('A', 'design', 10), ('B', 'design', 20), ('C', 'ops', 5);
        """
    )
    try:
        assert department_totals(conn) == [("design", 30), ("ops", 5)]
    finally:
        conn.close()
`,
      tips: [
        'SELECT 里的非聚合列必须出现在 GROUP BY 中。',
        '`SUM(salary)` 会按组计算，不是整张表的总和。',
        'ORDER BY department 让结果稳定，测试才能可靠比较列表。',
      ],
    }),
    optionalLesson({
      key: 'sql-join',
      title: '8.2 JOIN 关联查询',
      description: '把 customers 与 orders 连接起来，返回客户名、订单标题和金额。',
      code: `import sqlite3


def order_summaries(conn: sqlite3.Connection) -> list[tuple[str, str, int]]:
    # TODO: JOIN customers 与 orders，按 orders.id 排序
    pass
`,
      solution: `import sqlite3


def order_summaries(conn: sqlite3.Connection) -> list[tuple[str, str, int]]:
    rows = conn.execute(
        """
        SELECT customers.name, orders.title, orders.amount
        FROM orders
        JOIN customers ON customers.id = orders.customer_id
        ORDER BY orders.id
        """
    ).fetchall()
    return [(row[0], row[1], row[2]) for row in rows]
`,
      grader: `import sqlite3
from lesson import order_summaries


def make_conn():
    conn = sqlite3.connect(":memory:")
    conn.executescript(
        """
        CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
        CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, title TEXT, amount INTEGER);
        INSERT INTO customers VALUES (1, 'Ada'), (2, 'Lin');
        INSERT INTO orders VALUES (1, 2, 'Pen', 5), (2, 1, 'Book', 20);
        """
    )
    return conn


def test_joins_customer_names():
    conn = make_conn()
    try:
        assert order_summaries(conn) == [("Lin", "Pen", 5), ("Ada", "Book", 20)]
    finally:
        conn.close()
`,
      hiddenGrader: `import sqlite3
from lesson import order_summaries


def test_hidden_join_with_three_rows():
    conn = sqlite3.connect(":memory:")
    conn.executescript(
        """
        CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
        CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, title TEXT, amount INTEGER);
        INSERT INTO customers VALUES (1, 'A'), (2, 'B');
        INSERT INTO orders VALUES (10, 1, 'X', 1), (11, 1, 'Y', 2), (12, 2, 'Z', 3);
        """
    )
    try:
        assert order_summaries(conn) == [("A", "X", 1), ("A", "Y", 2), ("B", "Z", 3)]
    finally:
        conn.close()
`,
      tips: [
        'JOIN 条件写在 ON 后面，不要漏掉两张表的关联键。',
        '用 `orders JOIN customers` 让订单为主表，没有订单的客户不会出现。',
        'ORDER BY orders.id 比依赖插入顺序更可靠。',
      ],
    }),
    optionalLesson({
      key: 'sql-transaction',
      title: '8.3 事务与回滚',
      description: '实现账户转账：余额不足时回滚，成功时两条 UPDATE 同时生效。',
      code: `import sqlite3


def transfer(conn: sqlite3.Connection, from_id: int, to_id: int, amount: int) -> None:
    # TODO: 校验金额与余额，在事务中完成两条 UPDATE
    # 余额不足抛 ValueError("insufficient funds")
    pass
`,
      solution: `import sqlite3


def transfer(conn: sqlite3.Connection, from_id: int, to_id: int, amount: int) -> None:
    if amount <= 0:
        raise ValueError("amount must be positive")
    source = conn.execute("SELECT balance FROM accounts WHERE id = ?", (from_id,)).fetchone()
    target = conn.execute("SELECT balance FROM accounts WHERE id = ?", (to_id,)).fetchone()
    if source is None or target is None:
        raise ValueError("account not found")
    if source[0] < amount:
        raise ValueError("insufficient funds")
    with conn:
        conn.execute("UPDATE accounts SET balance = balance - ? WHERE id = ?", (amount, from_id))
        conn.execute("UPDATE accounts SET balance = balance + ? WHERE id = ?", (amount, to_id))
`,
      grader: `import sqlite3
import pytest
from lesson import transfer


def make_conn():
    conn = sqlite3.connect(":memory:")
    conn.executescript(
        """
        CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance INTEGER);
        INSERT INTO accounts VALUES (1, 100), (2, 20);
        """
    )
    return conn


def balance(conn, account_id):
    return conn.execute("SELECT balance FROM accounts WHERE id = ?", (account_id,)).fetchone()[0]


def test_transfers_both_balances():
    conn = make_conn()
    try:
        transfer(conn, 1, 2, 30)
        assert balance(conn, 1) == 70
        assert balance(conn, 2) == 50
    finally:
        conn.close()


def test_insufficient_funds_rolls_back():
    conn = make_conn()
    try:
        with pytest.raises(ValueError, match="insufficient"):
            transfer(conn, 2, 1, 999)
        assert balance(conn, 1) == 100
        assert balance(conn, 2) == 20
    finally:
        conn.close()
`,
      hiddenGrader: `import sqlite3
import pytest
from lesson import transfer


def test_hidden_rejects_non_positive_amount():
    conn = sqlite3.connect(":memory:")
    conn.executescript("CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance INTEGER); INSERT INTO accounts VALUES (1, 10), (2, 10);")
    try:
        with pytest.raises(ValueError):
            transfer(conn, 1, 2, 0)
        assert conn.execute("SELECT balance FROM accounts WHERE id = 1").fetchone()[0] == 10
    finally:
        conn.close()
`,
      tips: [
        '`with conn:` 会在成功时提交、异常时回滚，不要手动 commit 后再抛错。',
        '先检查余额，再执行 UPDATE，避免扣款后才发现余额不足。',
        '两条 UPDATE 要么都成功，要么都不生效，这是事务的核心。',
      ],
    }),
    optionalLesson({
      key: 'sql-window-rank',
      title: '8.4 窗口函数取每组第一名',
      description: '用 ROW_NUMBER 窗口函数找出每个部门薪资最高的员工。',
      code: `import sqlite3


def top_earners(conn: sqlite3.Connection) -> list[tuple[str, int]]:
    # TODO: 每个 department 取 salary 最高者，按 name 排序
    pass
`,
      solution: `import sqlite3


def top_earners(conn: sqlite3.Connection) -> list[tuple[str, int]]:
    rows = conn.execute(
        """
        SELECT name, salary
        FROM (
          SELECT name, salary,
                 ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC, name) AS rn
          FROM employees
        )
        WHERE rn = 1
        ORDER BY name
        """
    ).fetchall()
    return [(row[0], row[1]) for row in rows]
`,
      grader: `import sqlite3
from lesson import top_earners


def make_conn():
    conn = sqlite3.connect(":memory:")
    conn.executescript(
        """
        CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
        INSERT INTO employees (name, department, salary) VALUES
          ('Ada', 'eng', 200), ('Lin', 'eng', 300), ('Sam', 'sales', 150), ('Kim', 'sales', 120);
        """
    )
    return conn


def test_returns_one_per_department():
    conn = make_conn()
    try:
        assert top_earners(conn) == [("Lin", 300), ("Sam", 150)]
    finally:
        conn.close()
`,
      hiddenGrader: `import sqlite3
from lesson import top_earners


def test_hidden_tie_breaks_by_name():
    conn = sqlite3.connect(":memory:")
    conn.executescript(
        """
        CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
        INSERT INTO employees (name, department, salary) VALUES
          ('Zed', 'ops', 50), ('Amy', 'ops', 50), ('Bob', 'design', 10);
        """
    )
    try:
        assert top_earners(conn) == [("Amy", 50), ("Bob", 10)]
    finally:
        conn.close()
`,
      tips: [
        '窗口函数不会合并行，`ROW_NUMBER()` 给每组打序号，外层再筛 `rn = 1`。',
        '`PARTITION BY department` 表示按部门分组排名。',
        '并列薪资用 name 作为第二排序键，结果才稳定。',
      ],
    }),
    optionalLesson({
      key: 'sql-upsert',
      title: '8.5 UPSERT 插入或更新',
      description: '用 ON CONFLICT 实现配置项写入：不存在则插入，存在则覆盖值。',
      code: `import sqlite3


def upsert_setting(conn: sqlite3.Connection, key: str, value: str) -> None:
    # TODO: settings(key PRIMARY KEY, value)
    # 不存在插入，存在则更新 value
    pass
`,
      solution: `import sqlite3


def upsert_setting(conn: sqlite3.Connection, key: str, value: str) -> None:
    with conn:
        conn.execute(
            """
            INSERT INTO settings (key, value) VALUES (?, ?)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value
            """,
            (key, value),
        )
`,
      grader: `import sqlite3
from lesson import upsert_setting


def make_conn():
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT)")
    return conn


def test_inserts_new_key():
    conn = make_conn()
    try:
        upsert_setting(conn, "theme", "dark")
        assert conn.execute("SELECT value FROM settings WHERE key = 'theme'").fetchone()[0] == "dark"
    finally:
        conn.close()


def test_updates_existing_key():
    conn = make_conn()
    try:
        upsert_setting(conn, "theme", "dark")
        upsert_setting(conn, "theme", "light")
        assert conn.execute("SELECT COUNT(*) FROM settings").fetchone()[0] == 1
        assert conn.execute("SELECT value FROM settings WHERE key = 'theme'").fetchone()[0] == "light"
    finally:
        conn.close()
`,
      hiddenGrader: `import sqlite3
from lesson import upsert_setting


def test_hidden_upsert_keeps_other_keys():
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT)")
    try:
        upsert_setting(conn, "a", "1")
        upsert_setting(conn, "b", "2")
        upsert_setting(conn, "a", "3")
        assert conn.execute("SELECT key, value FROM settings ORDER BY key").fetchall() == [("a", "3"), ("b", "2")]
    finally:
        conn.close()
`,
      tips: [
        '`ON CONFLICT(key)` 依赖主键或唯一索引，否则 SQLite 不知道冲突在哪里。',
        '`excluded.value` 表示本次 INSERT 想写入的新值。',
        'UPSERT 比“先查再决定 insert/update”少一次往返，也避免竞态。',
      ],
    }),
    optionalLesson({
      key: 'sqlalchemy-select',
      title: '8.6 SQLAlchemy 2.0 select',
      description: '定义 User 模型，用 select、where 和 order_by 查询成年人。',
      code: `from sqlalchemy import select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    age: Mapped[int]


def find_adults(session: Session) -> list[User]:
    # TODO: age >= 18，按 name 排序，返回列表
    pass
`,
      solution: `from sqlalchemy import select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    age: Mapped[int]


def find_adults(session: Session) -> list[User]:
    return list(session.scalars(select(User).where(User.age >= 18).order_by(User.name)))
`,
      grader: `from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from lesson import Base, User, find_adults


def make_session():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    session = Session(engine)
    session.add_all([User(name="Lin", age=17), User(name="Ada", age=30), User(name="Sam", age=18)])
    session.commit()
    return session


def test_filters_and_sorts_adults():
    session = make_session()
    try:
        assert [user.name for user in find_adults(session)] == ["Ada", "Sam"]
    finally:
        session.close()
`,
      hiddenGrader: `from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from lesson import Base, User, find_adults


def test_hidden_empty_result():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    session = Session(engine)
    try:
        session.add(User(name="Kid", age=10))
        session.commit()
        assert find_adults(session) == []
    finally:
        session.close()
`,
      tips: [
        'SQLAlchemy 2.0 用 `select(User)`，`session.scalars(...)` 直接拿模型对象。',
        '`where(User.age >= 18)` 会生成参数化 SQL，不要把用户输入拼进字符串。',
        '`order_by(User.name)` 保证结果顺序稳定。',
      ],
    }),
    optionalLesson({
      key: 'sqlalchemy-relationship',
      title: '8.7 ORM 一对多关系',
      description: '定义 User.posts 与 Post.user 的双向关系，并通过关系读取某人的文章标题。',
      code: `from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    posts: Mapped[list["Post"]] = relationship(back_populates="user")


class Post(Base):
    __tablename__ = "posts"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    user: Mapped[User] = relationship(back_populates="posts")


def post_titles(session: Session, user_id: int) -> list[str]:
    # TODO: 读取用户，返回其文章标题列表
    pass
`,
      solution: `from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    posts: Mapped[list["Post"]] = relationship(back_populates="user")


class Post(Base):
    __tablename__ = "posts"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    user: Mapped[User] = relationship(back_populates="posts")


def post_titles(session: Session, user_id: int) -> list[str]:
    user = session.get(User, user_id)
    return [post.title for post in user.posts] if user else []
`,
      grader: `from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from lesson import Base, Post, User, post_titles


def make_session():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    session = Session(engine)
    ada = User(name="Ada", posts=[Post(title="A"), Post(title="B")])
    lin = User(name="Lin", posts=[Post(title="C")])
    session.add_all([ada, lin])
    session.commit()
    return session, ada.id, lin.id


def test_returns_titles_for_user():
    session, ada_id, _ = make_session()
    try:
        assert post_titles(session, ada_id) == ["A", "B"]
    finally:
        session.close()


def test_missing_user_returns_empty():
    session, _, _ = make_session()
    try:
        assert post_titles(session, 999) == []
    finally:
        session.close()
`,
      hiddenGrader: `from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from lesson import Base, Post, User, post_titles


def test_hidden_other_user_posts():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    session = Session(engine)
    try:
        user = User(name="Solo", posts=[Post(title="Only")])
        session.add(user)
        session.commit()
        assert post_titles(session, user.id) == ["Only"]
    finally:
        session.close()
`,
      tips: [
        '`relationship(back_populates=...)` 要在两边都写，双向关系才会同步。',
        '`ForeignKey("users.id")` 是数据库层约束，`relationship` 是 ORM 导航。',
        '访问 `user.posts` 会触发查询；列表推导式只是把标题取出来。',
      ],
    }),
    optionalLesson({
      key: 'sqlalchemy-transaction',
      title: '8.8 SQLAlchemy 事务',
      description: '用 Session 实现账户转账，成功 commit、失败 rollback，并验证余额不变。',
      code: `from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Account(Base):
    __tablename__ = "accounts"

    id: Mapped[int] = mapped_column(primary_key=True)
    balance: Mapped[int]


def transfer(session: Session, from_id: int, to_id: int, amount: int) -> None:
    # TODO: 校验金额与余额，更新两个 Account，成功 commit
    # 余额不足 rollback 并抛 ValueError("insufficient funds")
    pass
`,
      solution: `from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class Account(Base):
    __tablename__ = "accounts"

    id: Mapped[int] = mapped_column(primary_key=True)
    balance: Mapped[int]


def transfer(session: Session, from_id: int, to_id: int, amount: int) -> None:
    if amount <= 0:
        raise ValueError("amount must be positive")
    source = session.get(Account, from_id)
    target = session.get(Account, to_id)
    if source is None or target is None:
        raise ValueError("account not found")
    if source.balance < amount:
        session.rollback()
        raise ValueError("insufficient funds")
    source.balance -= amount
    target.balance += amount
    session.commit()
`,
      grader: `from sqlalchemy import create_engine
from sqlalchemy.orm import Session
import pytest
from lesson import Account, Base, transfer


def make_session():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    session = Session(engine)
    session.add_all([Account(id=1, balance=100), Account(id=2, balance=20)])
    session.commit()
    return session


def test_transfers_balances():
    session = make_session()
    try:
        transfer(session, 1, 2, 30)
        assert session.get(Account, 1).balance == 70
        assert session.get(Account, 2).balance == 50
    finally:
        session.close()


def test_insufficient_rolls_back():
    session = make_session()
    try:
        with pytest.raises(ValueError, match="insufficient"):
            transfer(session, 2, 1, 999)
        assert session.get(Account, 1).balance == 100
        assert session.get(Account, 2).balance == 20
    finally:
        session.close()
`,
      hiddenGrader: `from sqlalchemy import create_engine
from sqlalchemy.orm import Session
import pytest
from lesson import Account, Base, transfer


def test_hidden_missing_account():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    session = Session(engine)
    try:
        session.add(Account(id=1, balance=10))
        session.commit()
        with pytest.raises(ValueError):
            transfer(session, 1, 999, 1)
        assert session.get(Account, 1).balance == 10
    finally:
        session.close()
`,
      tips: [
        'Session 的 commit 只应在完整业务成功后调用。',
        '余额不足时先 `rollback()`，再抛错，避免脏状态留在会话里。',
        '测试里用 `session.get(Account, id)` 读取，确保看到提交后的真实值。',
      ],
    }),
    optionalLesson({
      key: 'sqlalchemy-pagination',
      title: '8.9 SQLAlchemy 分页',
      description: '用 order_by、limit、offset 实现稳定的用户分页，并处理超出范围的页。',
      code: `from sqlalchemy import select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]


def page_users(session: Session, limit: int, offset: int) -> list[User]:
    # TODO: 按 id 排序，limit/offset 分页
    pass
`,
      solution: `from sqlalchemy import select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]


def page_users(session: Session, limit: int, offset: int) -> list[User]:
    statement = select(User).order_by(User.id).limit(limit).offset(offset)
    return list(session.scalars(statement))
`,
      grader: `from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from lesson import Base, User, page_users


def make_session():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    session = Session(engine)
    session.add_all([User(name=name) for name in ["A", "B", "C", "D", "E"]])
    session.commit()
    return session


def test_returns_requested_page():
    session = make_session()
    try:
        assert [user.name for user in page_users(session, 2, 1)] == ["B", "C"]
    finally:
        session.close()


def test_offset_beyond_total_is_empty():
    session = make_session()
    try:
        assert page_users(session, 2, 99) == []
    finally:
        session.close()
`,
      hiddenGrader: `from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from lesson import Base, User, page_users


def test_hidden_limit_larger_than_total():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    session = Session(engine)
    try:
        session.add_all([User(name="A"), User(name="B")])
        session.commit()
        assert [user.name for user in page_users(session, 99, 0)] == ["A", "B"]
    finally:
        session.close()
`,
      tips: [
        '分页必须先有稳定排序，否则数据库可能返回任意顺序。',
        '`limit` 控制每页条数，`offset` 是跳过的条数，不是页码。',
        'offset 超出总数时 SQL 返回空列表，不需要额外判断。',
      ],
    }),
    optionalLesson({
      key: 'sqlalchemy-aggregate',
      title: '8.10 ORM 聚合与 outer join',
      description: '用 outer join 和 group_by 统计每个用户的文章数，包括 0 篇文章的用户。',
      code: `from sqlalchemy import ForeignKey, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]


class Post(Base):
    __tablename__ = "posts"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))


def post_counts(session: Session) -> list[tuple[str, int]]:
    # TODO: 返回 (name, count)，按 name 排序，保留 0 篇文章的用户
    pass
`,
      solution: `from sqlalchemy import ForeignKey, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]


class Post(Base):
    __tablename__ = "posts"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str]
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))


def post_counts(session: Session) -> list[tuple[str, int]]:
    statement = (
        select(User.name, func.count(Post.id))
        .outerjoin(Post, Post.user_id == User.id)
        .group_by(User.id)
        .order_by(User.name)
    )
    return [(row[0], row[1]) for row in session.execute(statement)]
`,
      grader: `from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from lesson import Base, Post, User, post_counts


def make_session():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    session = Session(engine)
    ada = User(name="Ada", id=1)
    lin = User(name="Lin", id=2)
    session.add_all([ada, lin])
    session.add_all([Post(title="A", user_id=1), Post(title="B", user_id=1)])
    session.commit()
    return session


def test_counts_posts_including_zero():
    session = make_session()
    try:
        assert post_counts(session) == [("Ada", 2), ("Lin", 0)]
    finally:
        session.close()
`,
      hiddenGrader: `from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from lesson import Base, Post, User, post_counts


def test_hidden_all_zero_counts():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    session = Session(engine)
    try:
        session.add_all([User(name="A", id=1), User(name="B", id=2)])
        session.commit()
        assert post_counts(session) == [("A", 0), ("B", 0)]
    finally:
        session.close()
`,
      tips: [
        '`outerjoin` 才能保留没有匹配文章的用户；普通 join 会把 0 篇的用户丢掉。',
        '`func.count(Post.id)` 只统计非 NULL 的文章 id，正好得到 0。',
        '`group_by(User.id)` 比按 name 分组更稳妥，重名用户不会合并。',
      ],
    }),
  ],
};
